import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

export default async function handler(req, res) {
  const { id } = req.query;

  const { data, error } = await supabase
    .from("shortlinks")
    .select("url, title, description, image")
    .eq("id", id)
    .single();

  if (error || !data) {
    return res.status(404).send("Link not found");
  }

  // Serve HTML with Open Graph tags for social media
  const html = `
    <!doctype html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <title>${data.title || "Shortlink"}</title>
      <meta property="og:title" content="${data.title || ""}">
      <meta property="og:description" content="${data.description || ""}">
      <meta property="og:image" content="${data.image || ""}">
      <meta property="og:url" content="${data.url}">
      <meta name="twitter:card" content="summary_large_image">
      <meta http-equiv="refresh" content="2;url=${data.url}">
    </head>
    <body>
      <p>Redirecting to <a href="${data.url}">${data.url}</a>...</p>
    </body>
    </html>
  `;

  res.setHeader("Content-Type", "text/html");
  res.status(200).send(html);
}