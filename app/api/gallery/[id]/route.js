import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";

const IMAGE_MAP = {
  "restauracion-1":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-db1d1973-5757-45cf-ae2f-3bc3fafa330c.png",
  "restauracion-2":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-78d6d0e1-3174-4da8-9b03-5763a2f590c4.png",
  "restauracion-3":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-83f5d716-6a50-4036-b98b-6490c406bb18.png",
  "restauracion-final-1":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-d64220d2-580e-4ffd-a3bd-13be170052d1.png",
  "restauracion-final-2":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-9b7520e4-bcb8-4109-a1d0-f219ea74e1b2.png",
  "multimedia-1":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-e9afb79b-8783-4ef9-baff-dcb451d3e3bd.png",
  "multimedia-2":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-7ae51c76-c274-4a84-9038-dd8ed935c3e5.png",
  "mantenimiento":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-05fc171c-185a-4c01-9d5c-050db7633aeb.png",
  "equipo-taller":
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-90c656e2-b892-4bec-910e-549200eff912.png",
  logo:
    "C:/Users/alfre/.cursor/projects/c-Users-alfre-OneDrive-Escritorio-Talleres-ferauto/assets/c__Users_alfre_AppData_Roaming_Cursor_User_workspaceStorage_empty-window_images_image-5f578050-7441-48bb-b83b-fcc112e3a519.png"
};

export async function GET(_request, { params }) {
  const imagePath = IMAGE_MAP[params.id];
  if (!imagePath) {
    return NextResponse.json({ error: "Imagen no encontrada" }, { status: 404 });
  }

  try {
    const buffer = await readFile(imagePath);
    return new Response(buffer, {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600"
      }
    });
  } catch {
    return NextResponse.json({ error: "No se pudo cargar la imagen" }, { status: 500 });
  }
}
