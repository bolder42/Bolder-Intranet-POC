import { getI18n } from "@/lib/i18n/server";

export default async function WikiPage() {
  const { t } = await getI18n();

  return (
    <section>
      <h1>{t("wiki.title")}</h1>
      <p>{t("wiki.todo")}</p>
    </section>
  );
}
