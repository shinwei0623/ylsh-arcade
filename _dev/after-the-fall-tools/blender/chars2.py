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
 'vill':dict(body=0xb9ad94,joint=0x91876f,robe=0x9f947c,trim=0x7d735f,skirt=.75,wrap=0x8a7f68),
 'porter':dict(body=0xa99c83,joint=0x857b66,robe=0x8f846d,trim=0x6e6553,skirt=.55,hat=0x8a7444,pole=1),
 'disciple':dict(body=0x6d7d84,joint=0x56646b,robe=0x5d6c73,trim=0xc9c1ae,skirt=1,band=0x2f4f6a,bun=1,blade=1),
 'patrol':dict(body=0x56636f,joint=0x3e4852,robe=0x46525d,trim=0x2a3037,skirt=1,hat=0x6b5a3a,blade=1),
 'black':dict(body=0x18181b,joint=0x25252a,robe=0x141417,trim=0x34343a,skirt=0,hood=1,mask=1,blade=1,scarf=0x1d1d21),
 'elite':dict(body=0x34353a,joint=0x25262a,robe=0x2b2c30,trim=0x8f1d16,skirt=1,band=0x8f1d16,bun=1,blade=1,cape=0x1f2023),
 'ally':dict(body=0x4b5849,joint=0x3a4439,robe=0x3f4b3e,trim=0x6f7a5f,skirt=1,hat=0x8a7a55,blade=1),
 'boss':dict(body=0x5c7c84,joint=0x45616a,robe=0x4d6a72,trim=0xb9ab88,skirt=1.15,guan=0x1a1a1a,scroll=1),
}
built={}
def build(role,r):
    R=ROLES[role];tag=f'{role}_{r}';objs=[]
    mb=toon(tag+'_b',srgb(R['body']));mj=toon(tag+'_j',srgb(R['joint']))
    me=MESH[r].copy();me.data=MESH[r].data.copy();bpy.context.collection.objects.link(me);me.name=tag+'_mesh'
    for s in me.material_slots:s.material=mj if 'Joint' in (s.material.name if s.material else '') else mb
    objs.append(me)
    mr=toon(tag+'_r',srgb(R['robe']));mt=toon(tag+'_t',srgb(R['trim']))
    hp=head_w(r,'hips');hd=head_w(r,'head');ch=head_w(r,'chest')
    if R.get('skirt'):
        k=R['skirt'];sk=mesh_obj(tag+'_skirt','cone',mr,r1=H*.16*min(1.15,.85+k*.15),r2=H*.095,h=H*.36*k,v=28,open=True);attach(sk,r,'hips',(hp.x,hp.y,hp.z-H*.18*k+H*.05));objs.append(sk)
    col=mesh_obj(tag+'_collar','box',mt,s=(H*.025,H*.012,H*.2));attach(col,r,'chest',(ch.x+H*.02,ch.y-H*.075,ch.z+H*.02),(0,0,.55));objs.append(col)
    belt=mesh_obj(tag+'_belt','torus',mt,R=H*.095,r=H*.018);attach(belt,r,'spine',(hp.x,hp.y,hp.z+H*.07));objs.append(belt)
    for k in('farmL','farmR'):
        a=head_w(r,k);t=tail_w(r,k);m=(a+t)/2;d=(t-a).normalized()
        w=mesh_obj(tag+k,'cyl',mt,r=H*.032,h=H*.08,v=12);w.location=m;w.rotation_mode='QUATERNION';w.rotation_quaternion=Vector((0,0,1)).rotation_difference(d);bpy.context.view_layer.update();mw=w.matrix_world.copy()
        w.parent=RIG[r];w.parent_type='BONE';w.parent_bone=bn(k,r);bpy.context.view_layer.update();w.matrix_world=mw;objs.append(w)
    if R.get('hat'):  # 斗笠
        h=mesh_obj(tag+'_hat','cone',toon(tag+'_hat',srgb(R['hat'])),r1=H*.17,r2=H*.012,h=H*.075,v=28);attach(h,r,'head',(hd.x,hd.y,hd.z+H*.16));objs.append(h)
    if R.get('wrap'):  # 頭巾
        wr=mesh_obj(tag+'_wrap','sphere',toon(tag+'_wr',srgb(R['wrap'])),r=H*.062,s=(1.05,1.05,.75));attach(wr,r,'head',(hd.x,hd.y+H*.005,hd.z+H*.115));objs.append(wr)
    if R.get('band'):
        hb=mesh_obj(tag+'_hb','torus',toon(tag+'_band',srgb(R['band'])),R=H*.056,r=H*.009);attach(hb,r,'head',(hd.x,hd.y,hd.z+H*.095));objs.append(hb)
    if R.get('bun'):
        bun=mesh_obj(tag+'_bun','sphere',toon(tag+'_hair',srgb(0x0d0d0e)),r=H*.028);attach(bun,r,'head',(hd.x,hd.y+H*.02,hd.z+H*.155));objs.append(bun)
    if R.get('hood'):
        hood=mesh_obj(tag+'_hood','sphere',toon(tag+'_hd',srgb(0x0b0b0c)),r=H*.07,s=(1.08,1.1,1.15));attach(hood,r,'head',(hd.x,hd.y+H*.005,hd.z+H*.075));objs.append(hood)
    if R.get('mask'):
        mask=mesh_obj(tag+'_mask','cyl',toon(tag+'_mk',srgb(0x26262b)),r=H*.068,h=H*.05,v=20);attach(mask,r,'head',(hd.x,hd.y-H*.008,hd.z+H*.035));objs.append(mask)
    if R.get('scarf'):
        for i in range(2):
            t=mesh_obj(tag+f'_scarf{i}','box',toon(tag+f'_sc{i}',srgb(R['scarf'])),s=(H*.03,H*.005,H*.2));attach(t,r,'head',(hd.x+H*(i*.04-.02),hd.y+H*.09,hd.z),(0.9+i*.2,0,0));objs.append(t)
    if R.get('cape'):  # 清算小隊：短披肩
        cp=mesh_obj(tag+'_cape','cone',toon(tag+'_cp',srgb(R['cape'])),r1=H*.17,r2=H*.07,h=H*.16,v=24,open=True);attach(cp,r,'chest',(ch.x,ch.y+H*.01,ch.z+H*.02));objs.append(cp)
    if R.get('guan'):  # 文書：官帽
        g1=mesh_obj(tag+'_g1','cyl',toon(tag+'_gu',srgb(R['guan'])),r=H*.06,h=H*.09,v=20);attach(g1,r,'head',(hd.x,hd.y,hd.z+H*.16));objs.append(g1)
        g2=mesh_obj(tag+'_g2','box',toon(tag+'_gu2',srgb(R['guan'])),s=(H*.3,H*.02,H*.012));attach(g2,r,'head',(hd.x,hd.y+H*.04,hd.z+H*.15));objs.append(g2)
    if R.get('pole'):  # 挑夫：扁擔與兩個籮筐
        mp=toon(tag+'_pole',srgb(0x6b5233));mk=toon(tag+'_bk',srgb(0x9c8458))
        pl=mesh_obj(tag+'_pole','box',mp,s=(H*.62,H*.018,H*.018));attach(pl,r,'chest',(ch.x,ch.y+H*.02,ch.z+H*.11));objs.append(pl)
        for sx in(-1,1):
            bk=mesh_obj(tag+f'_bk{sx}','cyl',mk,r=H*.07,h=H*.1,v=16);attach(bk,r,'chest',(ch.x+sx*H*.29,ch.y+H*.02,ch.z-H*.15));objs.append(bk)
            for dx in(-.04,.04):
                rp=mesh_obj(tag+f'_rp{sx}{dx}','box',mp,s=(H*.006,H*.006,H*.23));attach(rp,r,'chest',(ch.x+sx*H*.29+dx*H,ch.y+H*.02,ch.z-H*.01));objs.append(rp)
    if R.get('scroll'):
        hr=head_w(r,'handR');sc_=mesh_obj(tag+'_scroll','cyl',toon(tag+'_sc',srgb(0xd8ccae)),r=H*.025,h=H*.2,v=12);attach(sc_,r,'handR',(hr.x,hr.y-H*.03,hr.z),(0,math.pi/2,0));objs.append(sc_)
    if R.get('blade'):
        bl=mesh_obj(tag+'_blade','box',toon(tag+'_bl',srgb(0xc4c8cb),size=.4,smooth=.2),s=(H*.012,H*.032,H*.36));attach(bl,r,'handR',head_w(r,'handR'));objs.append(bl)
    return objs
for role in ROLES:built[(role,'A')]=build(role,'A')
for r in RIG:RIG[r].data.pose_position='POSE'
for m in MESH.values():m.hide_render=True
# 刀的位置用手骨座標再修正：讓刀沿手骨方向伸出
for (role,r),objs in built.items():
    bls=[o for o in objs if o.name.endswith('_blade')]
    if not bls:continue
    bl=bls[0]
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

JOBS=[('vill_walk','vill','Walk_Loop',8,'front'),('vill_die','vill','Death01',6,'front'),('vill_run','vill','Jog_Fwd_Loop',8,'back'),('vill_idle','vill','Idle_Loop',4,'front'),
 ('porter_walk','porter','Walk_Loop',8,'front'),('disciple_walk','disciple','Walk_Loop',8,'front'),('disciple_die','disciple','Death01',6,'front'),
 ('patrol_walk','patrol','Walk_Loop',8,'front'),('patrol_die','patrol','Death01',6,'front'),('black_run','black','Sprint_Loop',8,'front'),('black_die','black','Death01',6,'front'),
 ('elite_walk','elite','Walk_Formal_Loop',8,'front'),('ally_run','ally','Jog_Fwd_Loop',8,'back'),('boss_sit','boss','Sitting_Idle_Loop',4,'front')]
want=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else None
print('A actions ok',[j[2] for j in JOBS if j[2] not in bpy.data.actions])
def furniture():
    arm=RIG['A'];act=bpy.data.actions['Sitting_Idle_Loop'];ad=arm.animation_data or arm.animation_data_create();ad.action=act
    try:ad.action_slot=act.slots[0]
    except Exception:pass
    sc.frame_set(int(act.frame_range[0]));bpy.context.view_layer.update()
    hp=arm.matrix_world@arm.pose.bones[bn('hips','A')].head
    wd=toon('wood',srgb(0x4a3523));pa=toon('paper',srgb(0xd9cfb5))
    st=mesh_obj('stool','box',wd,s=(H*.26,H*.22,max(.01,hp.z-H*.06)));st.location=(hp.x,hp.y+H*.02,(hp.z-H*.06)/2)
    dk=mesh_obj('desk','box',wd,s=(H*.62,H*.24,H*.035));dk.location=(hp.x,hp.y-H*.3,H*.38)
    out=[st,dk]
    for dx in(-.27,.27):
        lg=mesh_obj('leg','box',wd,s=(H*.035,H*.2,H*.36));lg.location=(hp.x+dx*H,hp.y-H*.3,H*.18);out.append(lg)
    bk=mesh_obj('ledger','box',pa,s=(H*.2,H*.13,H*.02));bk.location=(hp.x+H*.08,hp.y-H*.3,H*.41);bk.rotation_euler=(0,0,.2);out.append(bk)
    built[('boss','A')]+=out
furniture()
for nm,role,anim,n,view in JOBS:
    if want and nm not in want:continue
    bake(nm,role,'A',anim,n,view=view,only=[0,3] if os.environ.get('QUICK') else None)
