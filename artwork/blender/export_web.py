"""Export only the editable glass meshes for the live website."""
import bpy, os
root=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(root,'chakra-glass.blend'))
bpy.ops.object.select_all(action='DESELECT')
for obj in bpy.data.objects:
    if obj.name.startswith('Glass block'):
        obj.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.abspath(os.path.join(root,'../../public/chakra-glass.glb')),use_selection=True,export_format='GLB',export_apply=True)
