import bpy,math,json,os,sys
from mathutils import Vector
from PIL import Image
import addon_utils
cams=json.load(open('/tmp/ink/glb/cams.json'))
OUT='/tmp/ink/pout';os.makedirs(OUT,exist_ok=True)
want=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else list(cams)
def t2b(v):return Vector((v[0],-v[2],v[1]))
def inkify(m):
    if not m or not m.node_tree:return
    nt=m.node_tree;pb=[n for n in nt.nodes if n.type=='BSDF_PRINCIPLED']
    if not pb:return
    pb=pb[0];out=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
    bc=pb.inputs['Base Color'];src=bc.links[0].from_socket if bc.links else None;col=tuple(bc.default_value)
    em_in=pb.inputs.get('Emission Color');est=pb.inputs.get('Emission Strength')
    glow=em_in and (em_in.links or sum(em_in.default_value[:3])>0.05) and est and est.default_value>0
    t=nt.nodes.new('ShaderNodeBsdfToon');t.inputs['Size'].default_value=.7;t.inputs['Smooth'].default_value=.08
    e=nt.nodes.new('ShaderNodeEmission');e.inputs['Strength'].default_value=.42
    if src:nt.links.new(src,t.inputs['Color']);nt.links.new(src,e.inputs['Color'])
    else:t.inputs['Color'].default_value=col;e.inputs['Color'].default_value=col
    ad=nt.nodes.new('ShaderNodeAddShader');nt.links.new(t.outputs[0],ad.inputs[0]);nt.links.new(e.outputs[0],ad.inputs[1])
    fin=ad.outputs[0]
    if glow:
        g=nt.nodes.new('ShaderNodeEmission');g.inputs['Strength'].default_value=2.0
        if em_in.links:nt.links.new(em_in.links[0].from_socket,g.inputs['Color'])
        else:g.inputs['Color'].default_value=em_in.default_value
        a2=nt.nodes.new('ShaderNodeAddShader');nt.links.new(fin,a2.inputs[0]);nt.links.new(g.outputs[0],a2.inputs[1]);fin=a2.outputs[0]
    # 保留透明（布旗、紙窗）
    al=pb.inputs['Alpha']
    if al.links or al.default_value<.99:
        tr=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader')
        if al.links:nt.links.new(al.links[0].from_socket,mx.inputs[0])
        else:mx.inputs[0].default_value=al.default_value
        nt.links.new(tr.outputs[0],mx.inputs[1]);nt.links.new(fin,mx.inputs[2]);fin=mx.outputs[0]
    nt.links.new(fin,out.inputs['Surface'])
for name in want:
    bpy.ops.wm.read_factory_settings(use_empty=True);addon_utils.enable('cycles',default_set=True)
    sc=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=f'/tmp/ink/glb/{name}.glb')
    for m in bpy.data.materials:inkify(m)
    bpy.ops.mesh.primitive_plane_add(size=60);pl=bpy.context.object;pl.is_shadow_catcher=True
    c=cams[name];cam=bpy.data.cameras.new('c');cam.lens_unit='FOV';cam.sensor_fit='VERTICAL';cam.angle=math.radians(c['fov'])
    co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;co.location=t2b(c['pos'])
    co.rotation_euler=(t2b(c['look'])-co.location).to_track_quat('-Z','Y').to_euler()
    l=bpy.data.lights.new('sun','SUN');l.energy=4.2;l.color=(1,.94,.85);l.angle=math.radians(3);lo=bpy.data.objects.new('sun',l);sc.collection.objects.link(lo)
    lo.rotation_euler=(-t2b([6,10,8])).to_track_quat('-Z','Y').to_euler()
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.58,.62,1);w.node_tree.nodes['Background'].inputs[1].default_value=.9
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=40;sc.cycles.use_denoising=False
    sc.render.film_transparent=True;sc.render.resolution_x=512;sc.render.resolution_y=416;sc.view_settings.view_transform='Standard'
    sc.render.use_freestyle=True;sc.render.line_thickness_mode='ABSOLUTE'
    fs=sc.view_layers[0].freestyle_settings
    for x in list(fs.linesets):fs.linesets.remove(x)
    fs.crease_angle=math.radians(120)
    ls=fs.linesets.new('ink');ls.select_by_visibility=True;ls.select_silhouette=True;ls.select_border=False;ls.select_crease=True;ls.select_external_contour=True
    ls.select_by_collection=False
    # 影子接收面不描線
    pl.hide_render=False
    ls.select_by_face_marks=False
    st=ls.linestyle;st.color=(.006,.005,.004);st.alpha=1;st.thickness=2.1;st.chaining='PLAIN'
    cm=st.thickness_modifiers.new('cal','CALLIGRAPHY');cm.orientation=30;cm.thickness_min=.8;cm.thickness_max=3.2;cm.blend='MULTIPLY'
    nz=st.geometry_modifiers.new('wob','PERLIN_NOISE_1D');nz.frequency=6;nz.amplitude=.7
    # 排除地面：放到另一個集合
    col=bpy.data.collections.new('ground');sc.collection.children.link(col)
    for cl in pl.users_collection:cl.objects.unlink(pl)
    col.objects.link(pl);ls.select_by_collection=True;ls.collection=col;ls.collection_negation='EXCLUSIVE'
    sc.render.filepath=f'/tmp/ink/pfr.png';bpy.ops.render.render(write_still=True)
    import numpy as np
    A=np.array(Image.open('/tmp/ink/pfr.png').convert('RGBA')).astype(np.float32)
    rgb=A[...,:3];a=A[...,3]
    sh=(rgb.max(-1)<10)&(a<215)            # 影子接收面：只留真正的影子
    a[sh]=np.clip((a[sh]-70)*1.6,0,255)
    g=rgb.mean(-1,keepdims=True);rgb=g+(rgb-g)*.78                  # 降一點彩度
    rgb=rgb*np.array([1.03,1.0,.94])                                # 偏暖、像舊紙
    A[...,:3]=np.clip(rgb,0,255);A[...,3]=a
    im=Image.fromarray(A.astype(np.uint8),'RGBA');bb=im.getbbox();im=im.crop(bb) if bb else im
    im.thumbnail((256,256),Image.LANCZOS);im.save(f'{OUT}/{name}.webp','WEBP',quality=88,method=6);print('prop',name,im.size)
