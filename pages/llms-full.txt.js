import {
  renderDynamicLlmsTxt,
  recordAiBotHitNonBlocking,
} from "../lib/seo/llms-builder";

export async function getServerSideProps({ req, res }) {
  recordAiBotHitNonBlocking(req?.headers?.["user-agent"] || "", "/llms-full.txt");
  const body = await renderDynamicLlmsTxt({ mode: "full" });
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=21600, stale-while-revalidate=86400"
  );
  res.write(body);
  res.end();
  return { props: {} };
}

export default function LlmsFullTxtRoute() {
  return null;
}
