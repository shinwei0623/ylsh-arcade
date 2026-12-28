import bpy,math,sys,os,json
from mathutils import Vector,Matrix
import numpy as np
from PIL import Image
OUT='/tmp/ink/out';os.makedirs(OUT,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils;addon_utils.enable('cycles',default_set=True)
sc=bpy.context.scene
bpy.ops.import_scene.gltf(filepath='/home/claude/bake/model/AnimationLibrary_Godot_Standard.gltf')
bpy.ops.import_scene.gltf(filepath='/home/claude/bake/model/UAL2.glb')
for o in list(bpy.data.objects):
    if o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
RIG={'A':bpy.data.objects['Rig'],'B':bpy.data.objects['Armature']}
MESH={'A':bpy.data.objects['Mannequin'],'B':bpy.data.objects['Mannequin.001']}
BM={'head':('DEF-head','Head'),'handR':('DEF-hand.R','hand_r'),'handL':('DEF-hand.L','hand_l'),'spine':('DEF-spine.001','spine_02'),'hips':('DEF-hips','pelvis'),
    'chest':('DEF-spine.003','spine_03'),'farmL':('DEF-forearm.L','lowerarm_l'),'farmR':('DEF-forearm.R','lowerarm_r'),'neck':('DEF-neck','neck_01')}
def bn(k,r):return BM[k][0 if r=='A' else 1]
# --- materials ---
def toon(name,rgb,size=.62,smooth=.04,rim=None):
    m=bpy.data.materials.new(name);nt=m.node_tree;nt.nodes.clear()
    t=nt.nodes.new('ShaderNodeBsdfToon');t.inputs['Color'].default_value=(*rgb,1);t.inputs['Size'].default_value=size;t.inputs['Smooth'].default_value=smooth
    # 墨的暗部：再疊一層平塗，讓陰影不至於死黑
    e=nt.nodes.new('ShaderNodeEmission');e.inputs['Color'].default_value=(*[c*.35 for c in rgb],1);e.inputs['Strength'].default_value=1
    ad=nt.nodes.new('ShaderNodeAddShader');nt.links.new(t.outputs[0],ad.inputs[0]);nt.links.new(e.outputs[0],ad.inputs[1])
    o=nt.nodes.new('ShaderNodeOutputMaterial');nt.links.new(ad.outputs[0],o.inputs[0]);return m
def srgb(h):
    c=[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];return [x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c]
def mesh_obj(name,kind,mat,**k):
    if kind=='cone':bpy.ops.mesh.primitive_cone_add(vertices=k.get('v',24),radius1=k['r1'],radius2=k['r2'],depth=k['h'])
    elif kind=='cyl':bpy.ops.mesh.primitive_cylinder_add(vertices=k.get('v',16),radius=k['r'],depth=k['h'])
    elif kind=='box':bpy.ops.mesh.primitive_cube_add(size=1);bpy.context.object.scale=k['s'];bpy.ops.object.transform_apply(scale=True)
    elif kind=='sphere':bpy.ops.mesh.primitive_uv_sphere_add(segments=20,ring_count=12,radius=k['r']);bpy.context.object.scale=k.get('s',(1,1,1));bpy.ops.object.transform_apply(scale=True)
    elif kind=='torus':bpy.ops.mesh.primitive_torus_add(major_radius=k['R'],minor_radius=k['r'],major_segments=28,minor_segments=8)
    o=bpy.context.object;o.name=name;o.data.materials.append(mat)
    if kind not in('box',):bpy.ops.object.shade_smooth()
    if k.get('open'):  # 去掉上下蓋：長衫下擺
        import bmesh;bm=bmesh.new();bm.from_mesh(o.data)
        fs=[f for f in bm.faces if len(f.verts)>4];bmesh.ops.delete(bm,geom=fs,context='FACES');bm.to_mesh(o.data);bm.free()
        o.modifiers.new('s','SOLIDIFY').thickness=.008
    return o
def attach(o,r,key,world_loc,rot=(0,0,0)):
    arm=RIG[r];b=arm.data.bones[bn(key,r)]
    o.location=world_loc;o.rotation_euler=rot;bpy.context.view_layer.update()
    mw=o.matrix_world.copy()
    o.parent=arm;o.parent_type='BONE';o.parent_bone=b.name
    bpy.context.view_layer.update();o.matrix_world=mw
def head_w(r,k):arm=RIG[r];return arm.matrix_world@arm.data.bones[bn(k,r)].head_local
def tail_w(r,k):arm=RIG[r];return arm.matrix_world@arm.data.bones[bn(k,r)].tail_local
for r in RIG:RIG[r].data.pose_position='REST'
bpy.context.view_layer.update()
H=max((MESH['A'].matrix_world@Vector(c)).z for c in MESH['A'].bound_box)
print('H',H)
ROLES={
 'shadow':dict(body=0x2a2b30,joint=0x3a3b41,robe=0x1d1e22,trim=0x4a4c53,hood=True,sash=None,scarf=0x1b1b1e,blade=0xbfc3c6),
 'luqi':dict(body=0x3a404a,joint=0x4b525d,robe=0x323a46,trim=0x7a7468,hood=False,sash=0xb3271f,scarf=None,blade=0xd4d6d8),
}
built={}
def build(role,r):
    R=ROLES[role];tag=f'{role}_{r}';objs=[]
    for s in MESH[r].material_slots:
        pass
    mb=toon(tag+'_b',srgb(R['body']));mj=toon(tag+'_j',srgb(R['joint']))
    me=MESH[r].copy();me.data=MESH[r].data.copy();bpy.context.collection.objects.link(me);me.name=tag+'_mesh'
    for i,s in enumerate(me.material_slots):s.material=mj if 'Joint' in (s.material.name if s.material else '') else mb
    objs.append(me)
    mr=toon(tag+'_r',srgb(R['robe']));mt=toon(tag+'_t',srgb(R['trim']));mblade=toon(tag+'_bl',srgb(R['blade']),size=.4,smooth=.2)
    hp=head_w(r,'hips');hd=head_w(r,'head');ht=tail_w(r,'head');ch=head_w(r,'chest')
    # 長衫下擺（前後開衩感：兩片）
    sk=mesh_obj(tag+'_skirt','cone',mr,r1=H*.17,r2=H*.095,h=H*.36,v=28,open=True);attach(sk,r,'hips',(hp.x,hp.y,hp.z-H*.13));objs.append(sk)
    # 上衣交領：胸前斜襟
    col=mesh_obj(tag+'_collar','box',mt,s=(H*.025,H*.012,H*.2));attach(col,r,'chest',(ch.x+H*.02,ch.y-H*.075,ch.z+H*.02),(0,0.0,0.55));objs.append(col)
    # 護腕
    for k in('farmL','farmR'):
        a=head_w(r,k);t=tail_w(r,k);m=(a+t)/2;d=(t-a).normalized()
        w=mesh_obj(tag+k,'cyl',mt,r=H*.034,h=H*.09,v=12);w.location=m;w.rotation_mode='QUATERNION';w.rotation_quaternion=Vector((0,0,1)).rotation_difference(d);bpy.context.view_layer.update();mw=w.matrix_world.copy()
        w.parent=RIG[r];w.parent_type='BONE';w.parent_bone=bn(k,r);bpy.context.view_layer.update();w.matrix_world=mw;objs.append(w)
    # 腰帶
    belt=mesh_obj(tag+'_belt','torus',toon(tag+'_sash',srgb(R['sash'])) if R['sash'] else mt,R=H*.095,r=H*.022);attach(belt,r,'spine',(hp.x,hp.y,hp.z+H*.07));objs.append(belt)
    if R['sash']:
        ms=toon(tag+'_sash2',srgb(R['sash']))
        for i,dx in enumerate((-.025,.03)):
            t=mesh_obj(tag+f'_tail{i}','box',ms,s=(H*.035,H*.006,H*.26));attach(t,r,'spine',(hp.x+H*dx,hp.y+H*.1,hp.z-H*.05),(0.3+i*.15,0,0.1*(i*2-1)));objs.append(t)
    if R['hood']:
        hood=mesh_obj(tag+'_hood','sphere',toon(tag+'_hd',srgb(0x0b0b0c)),r=H*.07,s=(1.08,1.1,1.15));attach(hood,r,'head',(hd.x,hd.y+H*.005,hd.z+H*.075));objs.append(hood)
        mask=mesh_obj(tag+'_mask','cyl',toon(tag+'_mk',srgb(0x1e1e22)),r=H*.068,h=H*.05,v=20);attach(mask,r,'head',(hd.x,hd.y-H*.008,hd.z+H*.035));objs.append(mask)
    else:
        # 髮髻與束帶
        bun=mesh_obj(tag+'_bun','sphere',toon(tag+'_hair',srgb(0x0d0d0e)),r=H*.03);attach(bun,r,'head',(hd.x,hd.y+H*.02,hd.z+H*.155));objs.append(bun)
        hb=mesh_obj(tag+'_hb','torus',toon(tag+'_hband',srgb(R['sash'])),R=H*.056,r=H*.009);attach(hb,r,'head',(hd.x,hd.y,hd.z+H*.095));objs.append(hb)
    if R['scarf']:
        for i in range(2):
            t=mesh_obj(tag+f'_scarf{i}','box',toon(tag+f'_sc{i}',srgb(R['scarf'])),s=(H*.03,H*.005,H*.2));attach(t,r,'head',(hd.x+H*(i*.04-.02),hd.y+H*.09,hd.z+H*.0),(0.9+i*.2,0,0));objs.append(t)
    # 刀
    hr=head_w(r,'handR');g=[]
    bl=mesh_obj(tag+'_blade','box',mblade,s=(H*.012,H*.032,H*.36));attach(bl,r,'handR',(hr.x,hr.y,hr.z+H*.0));
    # 刀放進手中：以手掌位置延伸，前方
    objs.append(bl)
    return objs
for role in ROLES:
    for r in RIG:built[(role,r)]=build(role,r)
for r in RIG:RIG[r].data.pose_position='POSE'
for m in MESH.values():m.hide_render=True
# 刀的位置用手骨座標再修正：讓刀沿手骨方向伸出
for (role,r),objs in built.items():
    bl=[o for o in objs if o.name.endswith('_blade')][0]
    bl.matrix_parent_inverse=Matrix();b=RIG[r].data.bones[bn('handR',r)]
    bl.location=(0,b.length*0.9+H*.16,H*.01);bl.rotation_euler=(math.pi/2,0,0)
# --- render setup ---
sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=24;sc.cycles.use_denoising=False
sc.render.film_transparent=True;S=256;sc.render.resolution_x=sc.render.resolution_y=S;sc.render.resolution_percentage=100
sc.view_settings.view_transform='Standard'
w=bpy.data.worlds.new('w');sc.world=w;w.color=(0.28,0.28,0.3)
sc.render.use_freestyle=True;sc.render.line_thickness_mode='ABSOLUTE';sc.render.line_thickness=1.0
vl=sc.view_layers[0];fs=vl.freestyle_settings
for l in list(fs.linesets):fs.linesets.remove(l)
ls=fs.linesets.new('ink');ls.select_by_visibility=True;ls.select_silhouette=True;ls.select_border=True;ls.select_crease=False;ls.select_contour=False;ls.select_external_contour=True
st=ls.linestyle;st.color=(.004,.0035,.003);st.alpha=1.0;st.thickness=1.5;st.chaining='PLAIN'
cm=st.thickness_modifiers.new('cal','CALLIGRAPHY');cm.orientation=35;cm.thickness_min=.8;cm.thickness_max=2.4;cm.blend='MULTIPLY'
def light(n,typ,rot,en,col=(1,1,1)):
    l=bpy.data.lights.new(n,typ);l.energy=en;l.color=col;o=bpy.data.objects.new(n,l);sc.collection.objects.link(o);o.rotation_euler=rot;return o
light('key','SUN',(math.radians(50),0,math.radians(30)),5.0,(1,.95,.88))
light('rim','SUN',(math.radians(-55),0,math.radians(160)),3.2,(.8,.88,1))
cam=bpy.data.cameras.new('cam');cam.lens_unit='FOV';cam.sensor_fit='VERTICAL';cam.angle=math.radians(28)
co=bpy.data.objects.new('cam',cam);sc.collection.objects.link(co);sc.camera=co
def aim(view,el=.42):
    d=H*3.4;s=1 if view=='back' else -1
    co.location=(0,s*math.cos(el)*d,H*.5+math.sin(el)*d)
    dirv=Vector((0,0,H*.5))-co.location;co.rotation_euler=dirv.to_track_quat('-Z','Y').to_euler()
def show(role,r):
    for (ro,rr),objs in built.items():
        for o in objs:o.hide_render=not(ro==role and rr==r)
def bake(name,role,r,anim,frames,view='back',start=0,ln=None,only=None):
    show(role,r);arm=RIG[r];act=bpy.data.actions[anim]
    ad=arm.animation_data or arm.animation_data_create()
    if arm.animation_data.nla_tracks:
        for t in arm.animation_data.nla_tracks:t.mute=True
    ad.action=act
    try:ad.action_slot=act.slots[0]
    except Exception as e:pass
    f0,f1=act.frame_range;L=(f1-f0) if ln is None else ln
    aim(view);atlas=Image.new('RGBA',(S*frames,S))
    for i in range(frames):
        if only is not None and i not in only:continue
        sc.frame_set(int(round(f0+start+L*i/frames)))
        sc.render.filepath=f'/tmp/ink/fr.png';bpy.ops.render.render(write_still=True)
        atlas.paste(Image.open('/tmp/ink/fr.png').convert('RGBA'),(i*S,0))
    atlas=atlas.resize((atlas.width//2,atlas.height//2),Image.LANCZOS)
    atlas.save(f'{OUT}/{name}.webp','WEBP',quality=90,method=6);print('baked',name,frames)

# ---- 紙娃娃立繪：正面站姿，無刀，換護具 ----
for (role,r),objs in list(built.items()):
    for o in objs:
        if o.name.endswith('_blade'):o.hide_render=True;o.name+='_x'
def armor(role,kind):
    r='A';tag=f'{role}_{kind}';ch=head_w(r,'chest');hp=head_w(r,'hips');out=[]
    if kind=='leather':
        m=toon(tag,srgb(0x5a3a22));m2=toon(tag+'2',srgb(0x3a2616))
        b=mesh_obj(tag+'_v','cyl',m,r=H*.105,h=H*.2,v=20);b.scale=(1,.78,1);attach(b,r,'chest',(ch.x,ch.y,ch.z-H*.02));out.append(b)
        for sx in(-1,1):
            s_=mesh_obj(tag+f'_s{sx}','sphere',m2,r=H*.05,s=(1.1,1,.6));attach(s_,r,'chest',(ch.x+sx*H*.12,ch.y,ch.z+H*.06));out.append(s_)
    if kind=='iron':
        m=toon(tag,srgb(0x6d7378),size=.5,smooth=.15);m2=toon(tag+'2',srgb(0x3b3f43))
        for i in range(4):
            b=mesh_obj(tag+f'_p{i}','cyl',m if i%2==0 else m2,r=H*.11-i*H*.004,h=H*.055,v=20);b.scale=(1,.8,1);attach(b,r,'chest',(ch.x,ch.y,ch.z+H*.05-i*H*.05));out.append(b)
        for sx in(-1,1):
            s_=mesh_obj(tag+f'_s{sx}','box',m,s=(H*.1,H*.1,H*.03));attach(s_,r,'chest',(ch.x+sx*H*.13,ch.y,ch.z+H*.07),(0,sx*.35,0));out.append(s_)
    return out
ARM={(role,k):armor(role,k) for role in ROLES for k in('leather','iron')}
for (role,r),objs in built.items():
    if r=='B':
        for o in objs:o.hide_render=True
sc.render.resolution_x=sc.render.resolution_y=640
arm=RIG['A'];act=bpy.data.actions['Idle_Loop'];ad=arm.animation_data or arm.animation_data_create();ad.action=act
try:ad.action_slot=act.slots[0]
except Exception:pass
sc.frame_set(int(act.frame_range[0])+4)
aim('front',el=.12);cam.angle=math.radians(24)
for role in ROLES:
    for kind in('none','leather','iron'):
        for (ro,rr),objs in built.items():
            for o in objs:o.hide_render=not(ro==role and rr=='A') or o.name.endswith('_x')
        for (ro,k),objs in ARM.items():
            for o in objs:o.hide_render=not(ro==role and k==kind)
        sc.render.filepath='/tmp/ink/doll.png';bpy.ops.render.render(write_still=True)
        im=Image.open('/tmp/ink/doll.png').convert('RGBA');im=im.crop(im.getbbox());im.thumbnail((400,400),Image.LANCZOS)
        im.save(f'{OUT}/doll_{role}_{kind}.webp','WEBP',quality=90,method=6);print('doll',role,kind,im.size)
