import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie, deleteCookie, setResponseHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import {
  CASE_CODE, DOOR_ANSWERS, QUIZ_ANSWERS, SESSION_COOKIE,
  checkPassword, createSessionToken, verifySessionToken,
} from "./rose.server";

export const checkCaseCode = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: z.string().max(10) }).parse(d))
  .handler(async ({ data }) => ({ ok: data.code === CASE_CODE }));

export const checkDoor = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ door: z.number().int().min(0).max(12), answer: z.string().max(10) }).parse(d))
  .handler(async ({ data }) => ({ ok: Number(data.answer.trim()) === DOOR_ANSWERS[data.door] && data.answer.trim() !== "" }));

export const checkQuiz = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ answers: z.array(z.enum(["A", "B", "C", "D"])).length(3) }).parse(d))
  .handler(async ({ data }) => ({ ok: data.answers.every((a, i) => a === QUIZ_ANSWERS[i]) }));

export const submitLetter = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      username: z.string().trim().min(1, "Please enter your Plato username").max(60),
      message: z.string().trim().min(1, "Please write a message").max(5000),
      submissionKey: z.string().uuid(),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("letters")
      .upsert(
        { username: data.username, message: data.message, submission_key: data.submissionKey },
        { onConflict: "submission_key", ignoreDuplicates: true },
      );
    if (error) {
      console.error("letter save failed", error);
      return { ok: false as const, error: "Your letter couldn't be saved. Please try again." };
    }
    return { ok: true as const };
  });

export const unlockArchive = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ password: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    if (!checkPassword(data.password)) return { ok: false };
    setCookie(SESSION_COOKIE, await createSessionToken(), {
      httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 12,
    });
    return { ok: true };
  });

export const lockArchive = createServerFn({ method: "POST" }).handler(async () => {
  deleteCookie(SESSION_COOKIE, { path: "/" });
  return { ok: true };
});

export const getArchive = createServerFn({ method: "GET" }).handler(async () => {
  setResponseHeader("Cache-Control", "no-store");
  if (!(await verifySessionToken(getCookie(SESSION_COOKIE)))) return { authed: false as const, letters: [], total: 0 };
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error, count } = await supabaseAdmin
    .from("letters")
    .select("id, username, message, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error("Could not load letters");
  return { authed: true as const, letters: data ?? [], total: count ?? data?.length ?? 0 };
});
