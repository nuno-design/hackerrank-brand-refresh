"""Build and export the editable hero cylinder with the closing glass material."""
import bpy, math, os
root=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(root,'chakra-glass.blend'))
mat=bpy.data.materials.get('Emerald glass • transmission + volume absorption')
for obj in list(bpy.data.objects):
    if obj.type!='LIGHT': bpy.data.objects.remove(obj,do_unlink=True)
bpy.ops.object.empty_add(type='PLAIN_AXES')
rig=bpy.context.object;rig.name='Cylinder • glass panels'
for i in range(8):
    a=i*math.tau/8
    bpy.ops.mesh.primitive_cube_add(size=1,location=(-math.sin(a)*3.275,math.cos(a)*3.275,0))
    obj=bpy.context.object;obj.name=f'Cylinder glass {i+1:02d}'
    obj.dimensions=(2.64,.15,4.3)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    obj.rotation_euler.z=a;obj.parent=rig;obj.data.materials.append(mat)
    bevel=obj.modifiers.new('Polished bevel','BEVEL');bevel.width=.035;bevel.segments=3
    obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
bpy.ops.object.camera_add(location=(0,-11,4.3))
from mathutils import Vector
camera=bpy.context.object;camera.rotation_euler=(-camera.location).to_track_quat('-Z','Y').to_euler();camera.data.type='ORTHO';camera.data.ortho_scale=9
bpy.context.scene.camera=camera
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'chakra-cylinder.blend'))
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.data.objects:
    if obj.name.startswith('Cylinder glass'): obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(os.path.join(root,'../../public/chakra-cylinder.glb')),use_selection=True,export_format='GLB',export_apply=True)
