import { notFound } from "next/navigation";
import { and, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "@/db";
import { readings } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { toReadingDTO } from "@/lib/dto";
import ReadingResult from "@/components/reading/ReadingResult";
import ReadingEditor from "@/components/dashboard/ReadingEditor";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Reading columns without the base64 photo — the photo has its own cached route. */
const { palmImage: _palmImage, ...readingCols } = getTableColumns(readings);
const readingSelect = {
  ...readingCols,
  hasPalm: sql<boolean>`(${readings.palmImage} IS NOT NULL)`.as("has_palm"),
};

export default async function DashboardReadingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  const { id } = await params;
  const { edit } = await searchParams;
  if (!UUID.test(id)) notFound();
  const user = await requireUser(`/dashboard/readings/${id}`);
  const [row] = await db.select(readingSelect).from(readings).where(and(eq(readings.id, id), eq(readings.userId, user.id))).limit(1);
  if (!row) notFound();
  const dto = toReadingDTO(row);
  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-10">
      {/* The editor is an explicit action (?edit=1), never part of the reading
          itself. A free prediction must open clean, without title/notes/palm
          upload fields above it. */}
      {edit === "1" && <ReadingEditor key={dto.updatedAt} reading={dto} />}
      <ReadingResult reading={dto} backHref="/dashboard/readings" />
    </div>
  );
}
