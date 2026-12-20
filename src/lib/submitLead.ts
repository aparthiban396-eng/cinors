export interface LeadSubmissionInput {
  name: string;
  phone: string;
  email?: string;
  location: string;
  dimensions?: string;
  service: string;
  stage: string;
  sourceForm: "hero_form" | "estimate_section" | "consultation_modal";
  sourcePageUrl?: string;
}

export async function submitWebsiteLead(
  input: LeadSubmissionInput
): Promise<boolean> {
  let pageUrl = input.sourcePageUrl || "";
  let utmSource = "";
  let utmMedium = "";
  let utmCampaign = "";

  if (typeof window !== "undefined") {
    if (!pageUrl) {
      pageUrl = window.location.href;
    }
    const params = new URLSearchParams(window.location.search);
    utmSource = params.get("utm_source") || "";
    utmMedium = params.get("utm_medium") || "";
    utmCampaign = params.get("utm_campaign") || "";
  }

  const response = await fetch("/api/leads/", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...input,
      sourcePageUrl: pageUrl,
      utmSource,
      utmMedium,
      utmCampaign,
      botcheck: "",
    }),
  });

  if (!response.ok) {
    return false;
  }

  const data = (await response.json()) as { success?: boolean };
  return Boolean(data.success);
}
