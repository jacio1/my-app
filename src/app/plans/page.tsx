import { Entries } from "@/components/entries";

export default async function Page({ searchParams }: PageProps<"/plans">) {
  const params = await searchParams;
  return <Entries initialDate={typeof params.date === "string" ? params.date : undefined} startNew={params.new === "1"} section="plans" />;
}
