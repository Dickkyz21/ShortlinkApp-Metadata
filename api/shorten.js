import { createClient } from "@supabase/supabase-js";
import urlMetadata from "url-metadata";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { url, custom } = req.body;
  if (!url) return res.status(400).json({ error: "URL is required" });

  const id = custom || Math.random().toString(36).substring(2, 8);

  // check if alias already exists
  const { data: existing } = await supabase
    .from("shortlinks")
    .select("id")
    .eq("id", id)
    .single();

  if (existing) {
    return res.status(400).json({ error: "Custom ID already taken" });
  }

  // fetch metadata
  let title = "", description = "", image = "";
  try {
    const meta = await urlMetadata(url);
    title = meta["og:title"] || meta["title"] || "";
    description = meta["og:description"] || meta["description"] || "";
    image = meta["og:image"] || "";
  } catch (err) {
    console.log("Metadata fetch failed:", err.message);
  }

  // save to DB
  const { error } = await supabase.from("shortlinks").insert({
    id,
    url,
    title,
    description,
    image
  });

  if (error) return res.status(500).json({ error: error.message });

  const shortUrl = `${req.headers.host}/${id}`;
  res.status(200).json({ short: shortUrl });
}