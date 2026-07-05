import { ClaimForm } from "@/components/claims/claim-form";
import { ClaimList } from "@/components/claims/claim-list";
import { PageHeader } from "@/components/layout/page-header";
import { createInsuranceClaim } from "@/lib/claims/actions";
import { getInsuranceClaims } from "@/lib/claims/queries";

export default async function ClaimsPage() {
  const claims = await getInsuranceClaims();

  return (
    <>
      <PageHeader title="理赔中心" description="集中记录出险、申请金额、实赔金额和理赔资料。" />
      <section className="grid gap-6 lg:grid-cols-[1fr_420px]">
        <ClaimList claims={claims} />
        <ClaimForm action={createInsuranceClaim} />
      </section>
    </>
  );
}
