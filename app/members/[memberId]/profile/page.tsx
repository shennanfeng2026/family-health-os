import { redirect } from "next/navigation";

type MemberProfilePageProps = {
  params: Promise<{ memberId: string }>;
};

export default async function MemberProfilePage({ params }: MemberProfilePageProps) {
  const { memberId } = await params;
  redirect(`/members/${memberId}`);
}
