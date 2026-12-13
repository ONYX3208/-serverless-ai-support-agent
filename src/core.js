/** Educational, fail-closed FAQ orchestration. All content is synthetic. */
export async function processEvent(event, ports) {
  await ports.forward();
  if (!event.enabled) return "offline";
  if (!event.id || !event.recipient || event.automated || event.paused) return "human_only";
  const match = /^FAQ:\s*(shipping|returns|hours)\s*$/i.exec(event.subject || "");
  if (!match) return "human_only";
  const topic = match[1].toLowerCase();
  try {
    const faq = await ports.getApproved(topic);
    if (!faq || typeof faq.answer !== "string" || !faq.answer.trim()) return "no_knowledge";
    if (!(await ports.claim(event.id))) return "duplicate";
    if (!(await ports.reserve())) return "quota";
    const response = await ports.classify(topic);
    const choice = response?.choices?.[0];
    if (choice?.finish_reason !== "stop" || typeof choice.message?.content !== "string") return "ai_failure";
    const parsed = JSON.parse(choice.message.content);
    if (!parsed || Array.isArray(parsed) || parsed.topic !== topic || Object.keys(parsed).length !== 1) return "ai_failure";
    if (!(await ports.stillEnabled())) return "offline";
    await ports.reply("Automated FAQ response:\n\n" + faq.answer);
    return "replied";
  } catch {
    return "human_only";
  }
}
