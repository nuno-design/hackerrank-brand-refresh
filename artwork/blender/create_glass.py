"""Run with Blender --background --python artwork/blender/create_glass.py.
Edit CONFIG and rerun to regenerate the editable scene and render.
"""
import bpy, math, os
from mathutils import Vector
ROOT = os.path.dirname(os.path.abspath(__file__))
CONFIG = dict(width=1.35, length=2.3, thickness=.38, bevel=.085,
              inner_radius=1.85, glass_roughness=.025, ior=1.5,
              absorption_density=2.8, resolution=1000, samples=128)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=CONFIG['samples']
scene.cycles.use_denoising=True
scene.cycles.max_bounces=16
scene.cycles.transmission_bounces=12
scene.cycles.glossy_bounces=8
scene.render.resolution_x=scene.render.resolution_y=CONFIG['resolution']
scene.render.resolution_percentage=100
scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value=(1,1,1,1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value=.06
scene.view_settings.view_transform='AgX'
scene.view_settings.exposure=1.2
mat=bpy.data.materials.new('Emerald glass • transmission + volume absorption')
mat.use_nodes=True
nodes=mat.node_tree.nodes
nodes.clear()
out=nodes.new('ShaderNodeOutputMaterial');out.location=(450,0)
glass=nodes.new('ShaderNodeBsdfPrincipled');glass.location=(0,100)
glass.inputs['Base Color'].default_value=(.22,.95,.48,1)
glass.inputs['Transmission Weight'].default_value=1
glass.inputs['Roughness'].default_value=CONFIG['glass_roughness']
glass.inputs['IOR'].default_value=CONFIG['ior']
volume=nodes.new('ShaderNodeVolumeAbsorption');volume.location=(0,-200)
volume.inputs['Color'].default_value=(.025,.68,.22,1)
volume.inputs['Density'].default_value=CONFIG['absorption_density']
mat.node_tree.links.new(glass.outputs['BSDF'],out.inputs['Surface'])
mat.node_tree.links.new(volume.outputs['Volume'],out.inputs['Volume'])
bpy.ops.object.empty_add(type='PLAIN_AXES')
rig=bpy.context.object;rig.name='Glass ring • rotate or scale all blocks'
for key,value in CONFIG.items():rig[key]=value
for i in range(8):
    a=i*math.tau/8
    r=CONFIG['inner_radius']+CONFIG['length']/2
    bpy.ops.mesh.primitive_cube_add(size=1,location=(-math.sin(a)*r,math.cos(a)*r,CONFIG['thickness']/2+.015))
    obj=bpy.context.object;obj.name=f'Glass block {i+1:02d}'
    obj.dimensions=(CONFIG['width'],CONFIG['length'],CONFIG['thickness'])
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.rotation_euler.z=a;obj.parent=rig
    obj.data.materials.append(mat)
    bevel=obj.modifiers.new('Editable polished bevel','BEVEL');bevel.width=CONFIG['bevel'];bevel.segments=3
    normal=obj.modifiers.new('Weighted face normals','WEIGHTED_NORMAL')
    for poly in obj.data.polygons:poly.use_smooth=False
floor_mat=bpy.data.materials.new('White studio floor');floor_mat.diffuse_color=(1,1,1,1)
floor_mat.use_nodes=True
floor_mat.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.55
bpy.ops.mesh.primitive_plane_add(size=200)
floor=bpy.context.object;floor.name='Studio floor';floor.data.materials.append(floor_mat)
# Keep the floor for glass reflections/refraction, but exclude it from the camera.
floor.is_shadow_catcher=False
floor.visible_camera=False
scene.render.film_transparent=True
def aim(obj,at=(0,0,0)):
    obj.rotation_euler=(Vector(at)-obj.location).to_track_quat('-Z','Y').to_euler()
def area(name,pos,power,sx,sy):
    data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='RECTANGLE';data.size=sx;data.size_y=sy
    obj=bpy.data.objects.new(name,data);scene.collection.objects.link(obj);obj.location=pos;aim(obj)
area('Key • large softbox',(-3,4,7),1100,5,4)
area('Rim • narrow strip',(4,1,5),650,.65,5)
area('Fill • front',(-2,-4,6),450,3,2)
bpy.ops.object.camera_add(location=(0,-2.5,18))
camera=bpy.context.object;camera.name='Camera • studio top view';aim(camera)
camera.data.type='ORTHO';camera.data.ortho_scale=10
scene.camera=camera
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.filepath=os.path.join(ROOT,'glass-ring-render.png')
# Keep a reference image in the file for comparison, without using it in rendering.
ref=os.path.abspath(os.path.join(ROOT,'../../public/chakra-glass-shorter.png'))
if os.path.exists(ref):
    image=bpy.data.images.load(ref);image.pack()
notes=bpy.data.texts.new('README • Glass sculpture')
notes.write('Eight true solid meshes with editable bevel modifiers. Material uses transmission and volume absorption.\nAdjust individual block dimensions, bevel widths, glass nodes, lights and camera.\nFor repeatable proportional edits, change CONFIG in create_glass.py and rerun.\nReference image is packed for comparison only; render uses only geometry and lighting.\n')
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'chakra-glass.blend'))
bpy.ops.render.render(write_still=True)
