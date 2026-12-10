"use server";
import { CreateProjectSchema, UpdateProjectSchema } from "@bolder/shared";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { api, getAuthHeaders } from "@/lib/api";
import { createTranslator } from "@/lib/i18n/translate";

export async function saveProject(_previous: string, form: FormData): Promise<string> {
  const session = await auth();
  const t = createTranslator(session?.user.locale ?? "en");
  if (!session?.user || !["tech_lead", "admin"].includes(session.user.role))
    return t("projects.errors.cannotModify");
  const projectId = String(form.get("projectId") ?? "");
  const date = String(form.get("deadline") ?? "");
  const input = {
    name: String(form.get("name") ?? ""),
    description: String(form.get("description") ?? ""),
    deadline: date ? Date.parse(`${date}T00:00:00Z`) : null,
    memberIds: form.getAll("memberIds").map(Number),
  };
  if (!(projectId ? UpdateProjectSchema : CreateProjectSchema).safeParse(input).success)
    return t("projects.errors.checkFields");
  let destination = projectId;
  try {
    const headers = await getAuthHeaders();
    const response = projectId
      ? await api.api.projects[":projectId"].$patch(
          { param: { projectId }, json: UpdateProjectSchema.parse(input) },
          { headers },
        )
      : await api.api.projects.$post({ json: CreateProjectSchema.parse(input) }, { headers });
    if (!response.ok) return t("projects.errors.save");
    const result = await response.json();
    if (!result.project) return t("projects.errors.saveGeneric");
    destination = String(result.project.id);
  } catch {
    return t("projects.errors.api");
  }
  revalidatePath("/app");
  revalidatePath("/app/projects", "layout");
  redirect(`/app/projects/${destination}`);
}

export async function deleteProjectAction(_previous: string, form: FormData): Promise<string> {
  const session = await auth();
  const t = createTranslator(session?.user.locale ?? "en");
  if (!session?.user || !["tech_lead", "admin"].includes(session.user.role))
    return t("projects.errors.cannotDelete");
  const projectId = String(form.get("projectId") ?? "");
  if (
    !/^\d+$/.test(projectId) ||
    !Number.isSafeInteger(Number(projectId)) ||
    Number(projectId) <= 0
  )
    return t("projects.errors.invalid");
  try {
    const headers = await getAuthHeaders();
    const response = await api.api.projects[":projectId"].$delete(
      { param: { projectId } },
      { headers },
    );
    if (!response.ok) return t("projects.errors.delete");
  } catch {
    return t("projects.errors.api");
  }
  revalidatePath("/app", "layout");
  redirect("/app/projects");
}
