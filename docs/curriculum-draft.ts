/**
 * CharmLab 14-day curriculum draft.
 * Everyday social and dating confidence sprint.
 * Tone: warm, adult, research-informed, discreet.
 * Practice is private and phone-only; real-world reps stay small and consensual.
 */

export type LabMode = "voice" | "camera" | "both" | "none";
export type BlockKind = "warmup" | "core" | "lab" | "world";

export interface PracticeBlock {
  id: string;
  title: string;
  minutes: number;
  kind: BlockKind;
  instructions: string[];
  prompt: string;
  successCue: string;
}

export interface ScorecardDimension {
  id: string;
  label: string;
  description: string;
}

export interface CurriculumDay {
  day: number;
  title: string;
  subtitle: string;
  researchNote: string;
  whyItMatters: string;
  labMode: LabMode;
  scorecard: ScorecardDimension[];
  fullBlocks: [PracticeBlock, PracticeBlock, PracticeBlock, PracticeBlock];
  quickBlocks: [PracticeBlock, PracticeBlock, PracticeBlock];
}

export interface CurriculumDraft {
  programId: string;
  title: string;
  subtitle: string;
  durationDays: 14;
  fullSessionMinutes: 16;
  quickSessionMinutes: 5;
  privacyNote: string;
  days: CurriculumDay[];
}

export const curriculumDraft: CurriculumDraft = {
  programId: "charmlab-14",
  title: "CharmLab",
  subtitle: "A 14-day everyday social and dating confidence sprint",
  durationDays: 14,
  fullSessionMinutes: 16,
  quickSessionMinutes: 5,
  privacyNote:
    "Recordings stay on your device. Camera and microphone are optional; timers and prompts still work if you skip them.",
  days: [
    {
      day: 1,
      title: "Unrehearsed Baseline",
      subtitle: "A 60-second local video, then a warm eye-contact and posture reset",
      researchNote:
        "People form durable first impressions from thin slices of behavior — often under a minute (Ambady & Rosenthal, 1992). A private, unrehearsed baseline gives you a fair Day 1 sample. Warmth and competence are the two primary dimensions of social perception (Fiske, Cuddy & Glick, 2007); today you simply notice both, without trying to perform them yet. Behavioral rehearsal works best when you can review yourself kindly (Bandura, 1977).",
      whyItMatters:
        "You cannot train what you have not seen. A short, unrehearsed clip shows how you actually arrive in a 1-on-1: gaze, posture, pace, and ease. Day 14 will use this same prompt so progress is visible, private, and honest.",
      labMode: "camera",
      scorecard: [
        {
          id: "d01-ease",
          label: "Ease on arrival",
          description: "How settled you look and sound in the first ten seconds, before any polish.",
        },
        {
          id: "d01-gaze",
          label: "Warm eye contact",
          description: "Whether your gaze feels available and kind, including natural glances away.",
        },
        {
          id: "d01-posture",
          label: "Open posture",
          description: "Feet, shoulders, and chin: grounded and unforced, facing the other person.",
        },
        {
          id: "d01-voice",
          label: "Unforced voice",
          description: "Audible, natural pace; you sound like yourself in a real conversation.",
        },
        {
          id: "d01-authenticity",
          label: "Authenticity",
          description: "You answered the prompt as you, without a speech or a persona.",
        },
      ],
      fullBlocks: [
        {
          id: "d01-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Stand or sit with both feet on the floor. Phone face-down for this block.",
            "Inhale through the nose for 4, exhale for 6. Repeat four times.",
            "Roll the shoulders back once, then let them drop. Soften the jaw.",
            "Look at a point across the room as if a friend just walked in. Let the eyes rest, then glance away.",
            "Say your first name once, at a volume you would use across a small table.",
          ],
          prompt:
            "Reset line: \"I'm here. I can take my time.\" Then look up as if greeting someone you already like.",
          successCue:
            "Your breath is slower, your shoulders are lower, and your face feels a little less braced.",
        },
        {
          id: "d01-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Do not script an answer. Read the prompt once, put the phone down, and wait five seconds.",
            "Speak for about 60 seconds as if a kind acquaintance asked. Stop when the thought lands.",
            "Repeat the same prompt a second time with a different everyday angle — still unrehearsed.",
            "On the third pass, add one small physical reset first: feet, shoulders, then look up before you speak.",
            "Notice, without judging: Did you rush? Look down? Shrink the story? That is useful baseline data.",
          ],
          prompt:
            "Unrehearsed prompt: \"What has your week actually been like?\" Answer as you would to a coworker in the hallway or a friend catching up — ordinary details welcome.",
          successCue:
            "You spoke for close to a minute without writing anything down, and you can name one habit you noticed.",
        },
        {
          id: "d01-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Prop the phone at eye level. Front camera on. This clip stays on your device.",
            "Frame from mid-chest up. Sit or stand so both shoulders are in view.",
            "Look at the lens as if it were the other person's eyes. Soften the gaze; blinking is fine.",
            "Record one unrehearsed 60-second answer to the baseline prompt. Do not restart for polish.",
            "Watch once with the sound off, then once with sound. Note gaze, posture, and ease — not attractiveness.",
            "Save or keep the clip labeled Day 1 Baseline. You will compare it on Day 14.",
          ],
          prompt:
            "Camera prompt: \"Tell me about a small good thing from the last few days.\" Speak to the lens as if to a friend across a coffee table.",
          successCue:
            "You have one unrehearsed 60-second clip saved locally, and you watched it once without restarting.",
        },
        {
          id: "d01-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "Choose one real conversation later today: coffee shop, coworker hallway, friend catch-up, or a date.",
            "Before you speak, take one slower exhale and let your gaze land on the other person's face.",
            "Ask one ordinary question, then stay for their answer without planning your next line.",
            "If it feels awkward, that still counts. The rep is showing up unrehearsed.",
            "Afterward, jot one private note: what felt easier than the baseline, and what still felt tight.",
          ],
          prompt:
            "Micro-rep: In a real 1-on-1, ask \"How's your day going so far?\" and keep warm eye contact through their first two sentences.",
          successCue:
            "You had one real exchange where you arrived a little more settled than usual, even if it was brief.",
        },
      ],
      quickBlocks: [
        {
          id: "d01-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Feet down. Four slow exhales, longer than the inhale.",
            "Drop the shoulders. Soften the jaw. Look up as if greeting someone.",
          ],
          prompt: "Say quietly: \"I can arrive as I am.\" Then lift your gaze.",
          successCue: "Your face and shoulders feel slightly less braced than a minute ago.",
        },
        {
          id: "d01-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Optional: start a local 60-second camera clip at eye level.",
            "Answer unrehearsed. Stop when the thought is done.",
            "If you recorded, watch once and note gaze and posture only.",
          ],
          prompt:
            "\"What has your week actually been like?\" Speak as you would to a friend catching up.",
          successCue: "You gave one unrehearsed answer and noticed one baseline habit.",
        },
        {
          id: "d01-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Pick one real person you will see later today.",
            "Plan only the arrival: exhale, look up, ask one ordinary question.",
          ],
          prompt:
            "Later: greet a coworker, barista, date, or friend with eye contact and \"How's your day going so far?\"",
          successCue: "You know who the rep is with and what you will do in the first ten seconds.",
        },
      ],
    },
    {
      day: 2,
      title: "Breath Support, Resonance & Grounded Presence",
      subtitle: "Let the voice ride a longer exhale so you sound settled in the room",
      researchNote:
        "Slow breathing around six breaths per minute can raise heart-rate variability and support a calmer physiological state (Lehrer & Gevirtz, 2014). Audible, steady speech depends on breath support and resonance — efficient airflow and a free vocal tract — more than on pushing volume (Titze, 2000). Grounded posture gives the breath somewhere to land, which listeners often read as presence.",
      whyItMatters:
        "A thin, rushed, or held voice makes ordinary conversation feel harder than it is. When breath and resonance are steadier, you can stay with someone without sounding braced. Presence starts in the body before it shows up as charm.",
      labMode: "voice",
      scorecard: [
        {
          id: "d02-breath",
          label: "Breath support",
          description: "Phrases ride a steady exhale; you are not gasping or squeezing the last words.",
        },
        {
          id: "d02-resonance",
          label: "Resonance",
          description: "The voice has some warmth and body, with less strain in the throat.",
        },
        {
          id: "d02-pace",
          label: "Settled pace",
          description: "You can finish a sentence without racing to the next inhale.",
        },
        {
          id: "d02-ground",
          label: "Grounded presence",
          description: "Feet, seat, and torso feel supported; the voice matches that steadiness.",
        },
      ],
      fullBlocks: [
        {
          id: "d02-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Sit or stand with weight even on both feet. One hand on the lower ribs.",
            "Inhale so the ribs widen sideways. Exhale with a soft \"sss\" for as long as is comfortable.",
            "Repeat four times. Keep the shoulders quiet.",
            "Hum on the next three exhales, feeling vibration at the lips or cheekbones.",
            "Speak one easy sentence on a single exhale: \"It's good to see you.\"",
          ],
          prompt:
            "Hum, then say: \"It's good to see you.\" Let the sentence ride the exhale instead of pushing it.",
          successCue:
            "You felt the ribs move, the hum buzz a little, and the greeting come out without a throat squeeze.",
        },
        {
          id: "d02-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Place the phone nearby as a timer only. No need to record yet.",
            "Read the three sample lines below, each on its own exhale. Pause. Inhale low.",
            "Now answer each prompt in two or three spoken sentences, inhaling before each new thought.",
            "If the voice thins, drop the volume slightly and add a little more hum on the next line.",
            "Finish with one 20-second answer about your day, keeping the same supported pace.",
          ],
          prompt:
            "Say, then expand: (1) Coffee shop — \"Could I get a pour-over, and how's the morning treating you?\" (2) Coworker hallway — \"I have two minutes — how did that meeting land?\" (3) Friend catch-up — \"I've been meaning to ask how the move went.\"",
          successCue:
            "Most sentences started after a real inhale, and your voice stayed audible without strain.",
        },
        {
          id: "d02-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Open the voice recorder. This audio stays on your device.",
            "Record 20 seconds of humming and easy greetings as a warm reference.",
            "Record a 60-second unrehearsed answer to the lab prompt, inhaling before each new beat.",
            "Play it back once. Listen for: running out of air, throat tightness, or a rushed last clause.",
            "Record a second 45-second take. Keep the same content style; change only breath and resonance.",
            "Compare the two takes. Keep the one that sounds more settled, even if it is less \"performed.\"",
          ],
          prompt:
            "Lab prompt: \"Tell me about a place you like to spend an ordinary Saturday.\" Imagine a date or a friend asked, and you have a minute.",
          successCue:
            "On the second take, at least one phrase sounded warmer or less rushed than the first.",
        },
        {
          id: "d02-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "Choose one real conversation later today.",
            "Before you speak, feel both feet and take one low inhale.",
            "Deliver your first sentence on that exhale, at a volume that reaches the other person.",
            "If you notice yourself rushing, pause, inhale, and finish the thought more slowly.",
            "Afterward, note whether the other person seemed to hear you easily.",
          ],
          prompt:
            "Micro-rep: Order coffee, greet a coworker, or open a date with one supported sentence — for example, \"Hi — good to see you. How has your afternoon been?\"",
          successCue:
            "Your first real sentence of the day landed without a rush or a swallowed ending.",
        },
      ],
      quickBlocks: [
        {
          id: "d02-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Hand on lower ribs. Three low inhales, three longer \"sss\" exhales.",
            "Hum once. Say one greeting on the exhale.",
          ],
          prompt: "Hum, then: \"It's good to see you.\"",
          successCue: "The greeting rode a supported exhale.",
        },
        {
          id: "d02-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Record 45 seconds if you like. Inhale before each new thought.",
            "Answer the prompt in a settled, audible voice.",
          ],
          prompt:
            "\"Tell me about a place you like on an ordinary Saturday.\" Speak as if a friend asked.",
          successCue: "You finished the thought without running out of air.",
        },
        {
          id: "d02-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one later conversation.",
            "Plan the first sentence and the inhale that comes before it.",
          ],
          prompt:
            "Later, open with a supported line such as \"Hi — how's your afternoon been?\"",
          successCue: "You know the first sentence you will say on a real exhale.",
        },
      ],
    },
    {
      day: 3,
      title: "Calm Silence Over Fillers",
      subtitle: "Let a pause do the work that \"um,\" \"like,\" and \"you know\" usually try to do",
      researchNote:
        "Fillers such as \"um\" and \"uh\" often mark planning or delay; they are human, and listeners use them as signals (Clark & Fox Tree, 2002). A calm, finished pause usually reads as more settled than a string of fillers, because silence can show that you are willing to take a moment (Goldman-Eisler studied pausing as part of the speech-planning cycle). The skill is replacing anxious fill with a breath and a clean restart.",
      whyItMatters:
        "Fillers are not a moral failing, but a cascade of them can make you sound less sure than you feel. A short silence gives your mind time to find the next true sentence. Other people usually wait more easily than we fear.",
      labMode: "voice",
      scorecard: [
        {
          id: "d03-fillers",
          label: "Filler load",
          description: "How often \"um,\" \"uh,\" \"like,\" or \"you know\" crowded the thought.",
        },
        {
          id: "d03-pause",
          label: "Comfort with pause",
          description: "You could stop, breathe, and resume without apologizing for the silence.",
        },
        {
          id: "d03-finish",
          label: "Finished sentences",
          description: "Thoughts landed cleanly before the next one began.",
        },
        {
          id: "d03-calm",
          label: "Calm recovery",
          description: "When a filler slipped in, you returned to the sentence without spiraling.",
        },
      ],
      fullBlocks: [
        {
          id: "d03-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Sit quietly. Inhale for 4, hold nothing, exhale for 6.",
            "Say \"hello\" and then stay silent for a full two-count. Notice the urge to add a sound.",
            "Repeat with \"I've been well\" plus a two-count of silence.",
            "If a filler appears, smile at it and return to the pause. No self-scolding.",
            "End with one clean sentence, then silence, then a second clean sentence.",
          ],
          prompt:
            "Practice pair: \"I've been well.\" [two-count silence] \"How about you?\"",
          successCue:
            "You completed at least two sentences with a real pause and no apology for the quiet.",
        },
        {
          id: "d03-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Set a timer. Answer each prompt below in three sentences.",
            "Rule: when you need time, close your mouth and inhale. Then continue.",
            "If \"um\" or \"like\" slips out, finish the sentence anyway. Do not restart the whole answer.",
            "After each answer, count fillers on your fingers. Aim lower on the next prompt, not perfect.",
            "Last round: leave a deliberate pause in the middle of the answer, then resume.",
          ],
          prompt:
            "Prompts: (1) Friend catch-up — \"What did you do this weekend?\" (2) Date — \"What kind of work keeps you interested lately?\" (3) Coworker — \"How's the project going, honestly?\"",
          successCue:
            "On the last prompt, you used at least one silent pause and fewer fillers than on the first.",
        },
        {
          id: "d03-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record a 60-second unrehearsed answer. Speak as you usually would.",
            "Play it back and tally fillers: um, uh, like, you know, so as a stall.",
            "Record a second 60-second take on the same prompt. Replace each stall with a closed-mouth pause.",
            "Play the second take. Count fillers again. Note whether the pauses felt longer to you than they sound.",
            "Keep the second take if it is calmer, even if a few fillers remain.",
          ],
          prompt:
            "Lab prompt: \"What's something you've been looking forward to, even if it's small?\" Imagine a date or a friend asked across a table.",
          successCue:
            "The second take has fewer fillers or clearer pauses than the first, and you did not rush to fill every gap.",
        },
        {
          id: "d03-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "In one real conversation today, notice the first time you want to stall with a filler.",
            "Close your mouth, inhale, and continue with the next true words.",
            "You do not need a silent personality. You need one or two clean pauses.",
            "If the other person fills the silence, let them. That is conversation, not a failure.",
            "Afterward, note whether the pause felt more dangerous than it actually was.",
          ],
          prompt:
            "Micro-rep: When someone asks how you are — barista small talk, a coworker, a date — answer in one clean sentence, pause, then ask back.",
          successCue:
            "You used at least one real pause in a live conversation and continued without a filler cascade.",
        },
      ],
      quickBlocks: [
        {
          id: "d03-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Two slow exhales.",
            "Say one sentence, keep a two-count silence, then a second sentence.",
          ],
          prompt: "\"I've been well.\" [pause] \"How about you?\"",
          successCue: "The pause happened with your mouth closed.",
        },
        {
          id: "d03-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Answer for about 45 seconds. Replace stalls with a breath.",
            "Optional: record and count fillers once.",
          ],
          prompt:
            "\"What's something small you've been looking forward to?\"",
          successCue: "You used at least one silent pause instead of a filler.",
        },
        {
          id: "d03-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Pick one later conversation.",
            "Commit to one clean pause after your first answer.",
          ],
          prompt:
            "Later: answer \"How are you?\" in one sentence, pause, then ask back.",
          successCue: "You know where you will try the pause today.",
        },
      ],
    },
    {
      day: 4,
      title: "Warmth First — Genuine Smiles & Relaxed Gaze",
      subtitle: "Lead with a real smile and eyes that can rest, then glance away",
      researchNote:
        "A Duchenne smile recruits the muscles around the eyes, not only the mouth; people often read that pattern as more genuine enjoyment (Ekman, Friesen & Hager). Warmth and competence are primary axes of social perception, and warmth is typically assessed first (Fiske, Cuddy & Glick, 2007). In coaching language this is sometimes tracked as a GCI/affability signal: approachability plus ease. Relaxed mutual gaze — looking, then glancing away — reads as interest without a stare.",
      whyItMatters:
        "Before anyone tracks your wit, they register whether you seem glad to be there. A genuine smile and a soft gaze make ordinary talk feel safer. Warmth is a skill of attention, and it can be practiced without becoming a performance.",
      labMode: "camera",
      scorecard: [
        {
          id: "d04-smile",
          label: "Genuine smile",
          description: "The smile reached the eyes at least once, without being held like a mask.",
        },
        {
          id: "d04-gaze",
          label: "Relaxed gaze",
          description: "You looked at the other person (or lens) kindly, with natural glances away.",
        },
        {
          id: "d04-face",
          label: "Facial ease",
          description: "Brow, jaw, and mouth were not braced between sentences.",
        },
        {
          id: "d04-affability",
          label: "Affability",
          description: "You seemed approachable and glad to be in the exchange — a GCI/affability cue.",
        },
      ],
      fullBlocks: [
        {
          id: "d04-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Look at your own face in the front camera for ten seconds, then look away. No critique.",
            "Recall a moment you actually felt fond of someone — a friend laughing, a pet, a kind text.",
            "Let the memory reach the eyes. Notice if the cheeks lift. Do not force a grin.",
            "Soften the gaze. Look at the lens, then glance to the side as you would in real talk.",
            "Release the smile fully, then let a smaller, real one return.",
          ],
          prompt:
            "Memory cue: picture a person you are genuinely glad to see. Let that land in the eyes before you speak.",
          successCue:
            "At least one smile involved the eyes, and your gaze could rest and then glance away.",
        },
        {
          id: "d04-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Practice three greetings, each with a real micro-smile and a soft landing of the eyes.",
            "Greeting 1: someone you like. Greeting 2: a polite stranger. Greeting 3: a slightly awkward hello.",
            "After each greeting, say one warm follow-on sentence, then let the smile ease. Do not hold it.",
            "Check the camera for a second: are the eyes involved, or only the mouth?",
            "Finish by listening to an imaginary answer while keeping a relaxed, interested face.",
          ],
          prompt:
            "Greetings to practice: coffee shop — \"Hi, good morning.\" Coworker hallway — \"Hey, good to see you.\" Date or friend — \"Hi — I'm glad we could do this.\"",
          successCue:
            "Each greeting had a brief genuine smile and eye contact, then a natural release.",
        },
        {
          id: "d04-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Prop the phone at eye level. Record a 45-second greeting-and-check-in as if the other person just sat down.",
            "Watch once with sound off. Look only at eyes, smile, and facial ease.",
            "Record a second take. This time, recall the fond memory just before you start.",
            "Watch the second take with sound off, then with sound. Note whether warmth arrived before the words.",
            "Keep the take that looks more at ease, even if the smile is smaller.",
          ],
          prompt:
            "Lab prompt: Greet the lens, then say \"How has your week been, really?\" Listen as if they answered, nod once, and add \"I'm glad you said that.\"",
          successCue:
            "On the second take, warmth showed in the eyes or the greeting felt less performed.",
        },
        {
          id: "d04-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "Choose one real hello today.",
            "Before you speak, find a genuine reason to be decently glad — even just that you showed up.",
            "Let a small smile reach the eyes, make brief warm contact, then glance naturally.",
            "Do not hold a grin through the whole exchange. Warmth can be quiet.",
            "Afterward, note whether the other person's face changed when you arrived warmly.",
          ],
          prompt:
            "Micro-rep: Greet a barista, coworker, friend, or date with eye contact and a real small smile, then ask one ordinary question.",
          successCue:
            "You offered one live greeting that felt warmer than your default, without forcing a grin.",
        },
      ],
      quickBlocks: [
        {
          id: "d04-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Recall a fond moment. Let the eyes join a small smile.",
            "Look at the lens, then glance away.",
          ],
          prompt: "Picture someone you are glad to see. Let that reach the eyes.",
          successCue: "A small, real smile appeared without being held.",
        },
        {
          id: "d04-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Optional camera: greet the lens and ask one warm check-in.",
            "Watch once with sound off if you recorded.",
          ],
          prompt:
            "\"Hi — I'm glad we could do this. How has your week been, really?\"",
          successCue: "The greeting included eye contact and a genuine, brief smile.",
        },
        {
          id: "d04-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one hello later today.",
            "Plan the smile, the gaze, and the first ordinary question.",
          ],
          prompt:
            "Later: greet someone with a real small smile and \"How's your day going?\"",
          successCue: "You know which hello will carry today's warmth rep.",
        },
      ],
    },
    {
      day: 5,
      title: "Deep Listening & Attunement",
      subtitle: "Stay with what they actually said, then reflect the feeling or the detail",
      researchNote:
        "Intimacy grows when people feel understood, validated, and cared for — perceived partner responsiveness (Reis & Shaver, 1988; Reis, Clark & Holmes, 2004). Empathic accuracy is the skill of inferring another person's thoughts and feelings with some fidelity (Ickes, 1993). In everyday talk, attunement often looks like a short reflection, a patient pause, and a response that follows their thread.",
      whyItMatters:
        "Most people are waiting to be heard more than they are waiting to be impressed. Deep listening makes a coffee chat or a date feel safer and more alive. Attunement is also how you earn the right to share something of your own.",
      labMode: "voice",
      scorecard: [
        {
          id: "d05-accuracy",
          label: "Reflection accuracy",
          description: "Your summary matched their detail or feeling, without adding a new agenda.",
        },
        {
          id: "d05-patience",
          label: "Patience",
          description: "You let them finish; you did not jump in with your own story too soon.",
        },
        {
          id: "d05-follow",
          label: "Thread following",
          description: "Your next line stayed with what they offered.",
        },
        {
          id: "d05-attune",
          label: "Attunement",
          description: "You caught tone or feeling, not only the facts.",
        },
      ],
      fullBlocks: [
        {
          id: "d05-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Put the phone down. Take three slower breaths.",
            "Listen to the room for twenty seconds: distant sound, your own breath, nothing to fix.",
            "Remind yourself: the next job is to catch, not to impress.",
            "Say one listening line out loud: \"So the part that stayed with you was...\"",
            "Relax the urge to prepare a reply while the other person is still talking.",
          ],
          prompt:
            "Listening stance: \"I'm going to catch what they actually said.\" Then sit still for one more breath.",
          successCue:
            "You spent a short stretch only receiving sound, and the listening line felt available.",
        },
        {
          id: "d05-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Play a 60–90 second clip from a podcast, interview, or a voice memo — any ordinary monologue.",
            "Listen once without pausing. Do not take notes.",
            "Say back, in one or two sentences, the main point and one specific detail.",
            "Play a second clip. This time, name the likely feeling as well as the fact: \"That sounds tiring,\" or \"You seemed proud of that.\"",
            "If you have no clip, read a short message from a friend, then practice the same reflection aloud.",
          ],
          prompt:
            "Reflection stems: \"So what I'm hearing is...\" / \"The part that sounds hardest is...\" / \"You lit up when you mentioned...\" Use one stem after each clip.",
          successCue:
            "You reflected a specific detail and, on the second clip, a plausible feeling.",
        },
        {
          id: "d05-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record yourself listening to a new 60-second clip, then responding aloud.",
            "Your response should include: one reflection, one short acknowledgment, and no advice unless asked.",
            "Play it back. Did you talk over the clip in your mind, or did the response follow their words?",
            "Record a second response to the same clip. Make it shorter and more specific.",
            "Keep the take that sounds more like a person listening than a person waiting to speak.",
          ],
          prompt:
            "After the clip, say: \"It sounds like [detail]. That seems [feeling]. What happened next?\" Adapt the words so they fit what you actually heard.",
          successCue:
            "Your second response was shorter, more specific, and stayed on their thread.",
        },
        {
          id: "d05-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "In one real conversation today, let the other person finish a full thought.",
            "Reflect one detail or feeling before you add your own story.",
            "Keep the reflection short. Then ask what happened next, or simply wait.",
            "If you miss, you can say \"Say that again — I want to get it.\"",
            "Afterward, note whether they added more once they felt caught.",
          ],
          prompt:
            "Micro-rep: Friend, coworker, or date shares something. You say, \"So the [meeting / trip / week] was more [tiring / good / messy] than you expected,\" then pause.",
          successCue:
            "You reflected something they actually said before steering the conversation to yourself.",
        },
      ],
      quickBlocks: [
        {
          id: "d05-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Three breaths. Listen to the room for fifteen seconds.",
            "Say one listening stem out loud.",
          ],
          prompt: "\"So what I'm hearing is...\"",
          successCue: "You shifted from planning to receiving.",
        },
        {
          id: "d05-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Play or recall 45 seconds of someone talking.",
            "Reflect one detail and one feeling aloud.",
          ],
          prompt:
            "\"The part that stayed with me is... That sounds...\"",
          successCue: "Your reflection named something specific they said.",
        },
        {
          id: "d05-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one later conversation.",
            "Commit to one reflection before your own story.",
          ],
          prompt:
            "Later: after they share, reflect one detail, then pause.",
          successCue: "You know you will catch first and share second.",
        },
      ],
    },
    {
      day: 6,
      title: "Follow-Up Questions That Spark Chemistry",
      subtitle: "Ask about the detail they just offered, then stay for the answer",
      researchNote:
        "Follow-up questions increase liking because they signal responsiveness: you heard the last answer and want more of it (Huang, Yeomans, Brooks, Minson & Gino, 2017). Chemistry in ordinary talk often comes from this second question, more than from a clever first one. Specific, curious follow-ups keep the other person in the conversation without turning it into an interview.",
      whyItMatters:
        "A first question opens a door. A follow-up tells the other person you walked through it with them. That is often what makes a date, a catch-up, or a hallway chat feel like chemistry rather than small talk.",
      labMode: "voice",
      scorecard: [
        {
          id: "d06-specific",
          label: "Specificity",
          description: "The follow-up picked up a concrete detail they actually said.",
        },
        {
          id: "d06-curiosity",
          label: "Curiosity",
          description: "The question sounded interested, not evaluative or interrogating.",
        },
        {
          id: "d06-turn",
          label: "Turn-taking",
          description: "You asked, then left room; you did not stack three questions.",
        },
        {
          id: "d06-spark",
          label: "Chemistry spark",
          description: "The follow-up invited a more personal or vivid answer.",
        },
      ],
      fullBlocks: [
        {
          id: "d06-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Breathe once, then say: \"I can ask one more thing.\"",
            "Recall a recent conversation. Name one detail the other person offered that you skipped.",
            "Turn that skipped detail into a single follow-up question, out loud.",
            "Practice asking it slowly, then waiting two seconds in silence.",
            "Drop any urge to make the question clever. Specific is enough.",
          ],
          prompt:
            "Warm-up: take a skipped detail from real life and ask, \"What was that like for you?\" or \"How did you end up doing that?\"",
          successCue:
            "You turned one real skipped detail into a simple follow-up and left a pause after it.",
        },
        {
          id: "d06-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Read each sample answer below as if the other person just said it.",
            "Ask one follow-up that uses a word or detail from their answer. No generic \"that's cool.\"",
            "Ask a second follow-up only after imagining their next sentence. One question at a time.",
            "Avoid \"why\" if it sounds like a challenge; prefer \"what,\" \"how,\" or \"what was that like.\"",
            "Last round: after your follow-up, add nothing. Let the imagined silence stand.",
          ],
          prompt:
            "Sample answers: Coffee shop — \"I've been up since five; the bakery opens early.\" Date — \"I just got back from visiting my sister.\" Coworker — \"The launch slipped a week.\" Friend — \"I've been cooking more, badly.\" Ask one specific follow-up to each.",
          successCue:
            "Each follow-up reused a detail they offered, and you asked only one question at a time.",
        },
        {
          id: "d06-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Play a 45–60 second clip of someone telling a small story, or reread a friend's message.",
            "Record yourself asking two follow-ups, with a pause after each as if waiting for an answer.",
            "Play it back. Cross out any question that could have been asked without listening.",
            "Record a second take. Make both questions more specific and a little warmer.",
            "Keep the take where the questions could only belong to that story.",
          ],
          prompt:
            "After the clip or message, ask: \"You mentioned [their detail] — how did that start?\" Pause. Then: \"What part of that are you still thinking about?\"",
          successCue:
            "Both follow-ups on the second take depended on what the other person actually said.",
        },
        {
          id: "d06-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "In one real conversation, ask your usual first question.",
            "Listen to the answer. Then ask one follow-up that uses their detail.",
            "Stop talking after the follow-up. Let them have the floor.",
            "If the moment is short — a barista, a hallway — one follow-up is the whole rep.",
            "Afterward, note whether the conversation went one layer deeper.",
          ],
          prompt:
            "Micro-rep: They say something ordinary (\"Long day,\" \"Just got in,\" \"Busy week\"). You ask one specific follow-up, such as \"What made it long?\" and stay quiet.",
          successCue:
            "You asked at least one live follow-up that could not have been prepared in advance.",
        },
      ],
      quickBlocks: [
        {
          id: "d06-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "One breath. Recall a skipped detail from a recent chat.",
            "Turn it into one follow-up and pause.",
          ],
          prompt: "\"How did you end up doing that?\" Then wait.",
          successCue: "You asked one simple follow-up and left a pause.",
        },
        {
          id: "d06-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Use one sample answer or a short clip.",
            "Ask two specific follow-ups, one at a time.",
          ],
          prompt:
            "They say: \"I just got back from visiting my sister.\" Ask one follow-up that uses a real detail.",
          successCue: "The follow-up could only belong to that answer.",
        },
        {
          id: "d06-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Pick one later conversation.",
            "Commit to a first question plus one follow-up.",
          ],
          prompt:
            "Later: after their answer, ask one specific follow-up and stay quiet.",
          successCue: "You know you will go one question deeper today.",
        },
      ],
    },
    {
      day: 7,
      title: "Midpoint Check-In & Vocal Variety",
      subtitle: "Look back at week one, then give the voice more color without performing",
      researchNote:
        "Prosody — pitch, pace, loudness, and pause — carries stance and engagement; a flatter voice is often heard as less involved (research on vocal dynamism and charisma includes work such as Rosenberg & Hirschberg, 2009, and Niebuhr and colleagues on charismatic speech). Variety works best when it follows meaning: a key word gets a little more time or lift. At the midpoint, a brief self-review supports deliberate practice without turning the sprint into self-criticism.",
      whyItMatters:
        "By Day 7 you have a week of reps. A midpoint check-in shows what is already easier. Vocal variety then helps warmth and interest travel through the voice, so listening, questions, and stories land with more life.",
      labMode: "voice",
      scorecard: [
        {
          id: "d07-pitch",
          label: "Pitch range",
          description: "The voice moved enough to mark meaning, without a sing-song performance.",
        },
        {
          id: "d07-pace",
          label: "Pace variation",
          description: "You slowed for the important beat and did not rush the whole answer.",
        },
        {
          id: "d07-emphasis",
          label: "Emphasis",
          description: "One or two key words carried a little more weight.",
        },
        {
          id: "d07-energy",
          label: "Vocal energy",
          description: "You sounded present and interested, still like yourself.",
        },
        {
          id: "d07-midpoint",
          label: "Midpoint honesty",
          description: "You named one real gain and one skill still worth practicing.",
        },
      ],
      fullBlocks: [
        {
          id: "d07-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Breathe low. Hum a gentle slide from a lower note to a slightly higher one, then back.",
            "Say \"really\" three ways: flat, surprised, and warmly curious. Keep all three kind.",
            "Speak the days-so-far sentence with a little more life on the key word.",
            "Shake out the hands. Drop the shoulders.",
            "Remind yourself: variety follows meaning. You are not auditioning.",
          ],
          prompt:
            "Say: \"This week I practiced showing up.\" Put a little more weight on \"showing up,\" then pause.",
          successCue:
            "You heard your own voice change on purpose, and it still sounded like you.",
        },
        {
          id: "d07-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Midpoint check: name out loud one skill that already feels easier than Day 1.",
            "Name one skill that still feels tight. No speech — two sentences total.",
            "Now tell a 40-second ordinary story. First pass: even pace, little color.",
            "Second pass: slow down on the turning point, lift slightly on the feeling word, pause before the last line.",
            "Third pass: keep the variety, drop any exaggeration. Aim for interested, not theatrical.",
          ],
          prompt:
            "Story prompt: \"A small moment from this week that was better than expected.\" Use a coffee run, a work win, a friend's text, or a date — whatever is true.",
          successCue:
            "You named one gain and one growing edge, and the last story pass had clearer emphasis than the first.",
        },
        {
          id: "d07-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record a 20-second midpoint check-in: one gain, one growing edge.",
            "Record a 50-second story with deliberate vocal variety.",
            "Play both back. Mark where the voice went flat even though the content mattered.",
            "Re-record only the story. Keep the same facts; change pace, pause, and emphasis.",
            "If you still have the Day 1 audio or video, listen to ten seconds for comparison — kindly.",
          ],
          prompt:
            "Lab prompt: \"Tell me about a small moment this week that was better than expected.\" Speak as if a friend asked on a walk.",
          successCue:
            "The second story take has at least one meaningful pause or emphasized word that the first take lacked.",
        },
        {
          id: "d07-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "In one real conversation, tell a short true beat from your week.",
            "Slow down on the part that mattered. Let one key word land.",
            "Then turn the floor back with a follow-up question.",
            "Notice whether the other person leaned in when your voice marked the feeling.",
            "Afterward, jot the midpoint note: one gain, one next focus.",
          ],
          prompt:
            "Micro-rep: Share one true sentence with a little more life — \"The best part of my week was actually pretty small\" — then ask about theirs.",
          successCue:
            "You used vocal variety once in a live conversation and completed a brief midpoint check.",
        },
      ],
      quickBlocks: [
        {
          id: "d07-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Hum a small slide. Say \"really\" with warm curiosity.",
            "Speak one sentence and weight the key word.",
          ],
          prompt: "\"This week I practiced showing up.\"",
          successCue: "The key word carried a little more life.",
        },
        {
          id: "d07-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Name one gain and one growing edge.",
            "Tell a 40-second story with one pause and one emphasized word.",
          ],
          prompt:
            "\"A small moment from this week that was better than expected.\"",
          successCue: "The story had one clear change in pace or emphasis.",
        },
        {
          id: "d07-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one later conversation.",
            "Plan one true sentence you will say with a little more life.",
          ],
          prompt:
            "Later: share one small true beat, then ask about their week.",
          successCue: "You know the sentence and the person.",
        },
      ],
    },
    {
      day: 8,
      title: "Pre-Social Nerves Reset",
      subtitle: "Treat the buzz before a conversation as energy you can use",
      researchNote:
        "Anxiety and excitement are both high-arousal states. Reappraising pre-performance nerves as excitement (\"I am excited\") can improve performance more than trying to calm down (Brooks, 2014). Cognitive reappraisal changes the meaning of a feeling without pretending the feeling is absent (Gross, 1998). A short body reset — longer exhale, feet, gaze — helps the new label land.",
      whyItMatters:
        "Nerves before a date, a party, or even a hallway hello are common. Fighting them often makes them louder. Naming the energy as readiness, then taking one small action, lets you enter the conversation without waiting to feel perfectly calm.",
      labMode: "both",
      scorecard: [
        {
          id: "d08-label",
          label: "Arousal labeling",
          description: "You named the feeling accurately — nerves, buzz, anticipation — without drama.",
        },
        {
          id: "d08-reappraisal",
          label: "Reappraisal",
          description: "You used an excitement or readiness frame that felt believable.",
        },
        {
          id: "d08-body",
          label: "Body calm",
          description: "Breath, feet, or shoulders settled enough to start.",
        },
        {
          id: "d08-ready",
          label: "Readiness",
          description: "You could begin the social moment without waiting for nerves to vanish.",
        },
      ],
      fullBlocks: [
        {
          id: "d08-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Notice the body: jaw, chest, stomach, hands. Name one sensation without fixing it.",
            "Take two physiological sighs: two short inhales through the nose, one long exhale through the mouth.",
            "Feel both feet. Unclench the hands.",
            "Say, only if it feels honest: \"This is energy. I can use it.\"",
            "Look up as if the other person just arrived. Let the face stay human, not frozen-calm.",
          ],
          prompt:
            "Reset line: \"I'm excited to be here\" — or, if that feels too big, \"I'm interested to see how this goes.\"",
          successCue:
            "You named a body sensation, lengthened the exhale, and used a readiness line you could believe.",
        },
        {
          id: "d08-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Pick a real upcoming social moment: a date, a gathering, a hard hello, a call.",
            "Write or say the worry in one sentence. Keep it factual.",
            "Reappraise in one sentence: what this energy might be for — curiosity, care, aliveness.",
            "Rehearse your first twenty seconds: greeting, one question, one pause. Do it twice.",
            "If nerves spike during rehearsal, sigh, plant the feet, and start the greeting again.",
          ],
          prompt:
            "Upcoming-moment prompts: before a date — \"I'm interested in how tonight feels.\" Before a coworker conversation — \"I can be clear and kind.\" Before a friend catch-up — \"I want to hear how they are.\"",
          successCue:
            "You named the worry, offered a believable reappraisal, and rehearsed a first twenty seconds twice.",
        },
        {
          id: "d08-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record a 30-second clip of yourself describing the upcoming moment and the nerves, plainly.",
            "Do the two sighs. Say the reappraisal line. Then record the first twenty seconds of the conversation.",
            "Watch or listen once. Note whether the second clip sounds more available than the first.",
            "If the reappraisal sounded fake, soften it and record the greeting once more.",
            "Keep the take where you sound willing to begin, not the take where you sound perfectly calm.",
          ],
          prompt:
            "Lab sequence: \"I'm a bit keyed up about [the date / the gathering / the conversation].\" Sigh. \"I'm excited to show up and listen.\" Then greet: \"Hi — good to see you.\"",
          successCue:
            "The greeting take sounds more willing and present than the nerves-only take.",
        },
        {
          id: "d08-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "Before your next real social moment today, take one long exhale out of sight.",
            "Use your believable reappraisal line silently.",
            "Enter with a greeting and one ordinary question. Do not wait to feel ready.",
            "If nerves stay, let them ride along while you listen.",
            "Afterward, note: Did the feeling change once the conversation started?",
          ],
          prompt:
            "Micro-rep: At the door, the table, or the hallway, exhale, think \"I'm interested,\" and say \"Hi — good to see you. How are you, really?\"",
          successCue:
            "You entered a real social moment while some nerves were still present.",
        },
      ],
      quickBlocks: [
        {
          id: "d08-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Two sighs. Feel both feet.",
            "Use a believable readiness line.",
          ],
          prompt: "\"I'm interested to see how this goes.\"",
          successCue: "The exhale lengthened and the line felt usable.",
        },
        {
          id: "d08-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Name one upcoming social moment and one worry.",
            "Reappraise, then rehearse the first twenty seconds once.",
          ],
          prompt:
            "Greet, ask one question, pause. Do it as if they just arrived.",
          successCue: "You rehearsed a start without waiting for calm.",
        },
        {
          id: "d08-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Name the next real social moment today.",
            "Plan the exhale, the line, and the greeting.",
          ],
          prompt:
            "Later: exhale, think \"I'm interested,\" and say hello.",
          successCue: "You have a reset you can use before you walk in.",
        },
      ],
    },
    {
      day: 9,
      title: "The 30-Second Conversational Story",
      subtitle: "Share a small true moment with a turn and a landing, then give the floor back",
      researchNote:
        "Stories can transport listeners into a scene and make meaning easier to feel (Green & Brock, 2000). Everyday oral stories often move through a simple shape: situation, a small snag or spark, and a landing (Labov’s narrative work describes this kind of structure). In 1-on-1 talk, a short story works when it stays reciprocal — you offer a piece of yourself, then return curiosity (social penetration is gradual; Altman & Taylor, 1973).",
      whyItMatters:
        "People connect through small, specific moments more than through résumés. A 30-second story lets you be known without taking over the conversation. The landing matters: you finish, then invite them back in.",
      labMode: "both",
      scorecard: [
        {
          id: "d09-clarity",
          label: "Clarity",
          description: "A listener could follow who, where, and what happened.",
        },
        {
          id: "d09-length",
          label: "Length",
          description: "The story stayed near 30 seconds and did not sprawl.",
        },
        {
          id: "d09-warmth",
          label: "Warmth",
          description: "The telling felt human and conversational, not like a pitch.",
        },
        {
          id: "d09-landing",
          label: "Landing",
          description: "You ended cleanly and returned the floor.",
        },
        {
          id: "d09-tone",
          label: "Conversational tone",
          description: "It sounded like something you would say across a table.",
        },
      ],
      fullBlocks: [
        {
          id: "d09-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Breathe. Recall three tiny true moments from the last week. No impressive ones required.",
            "Pick the smallest one that still has a feeling.",
            "Say only the landing line: what you want the other person to know at the end.",
            "Smile slightly if the memory is warm. Keep the body easy.",
            "Remind yourself: 30 seconds, then a question back.",
          ],
          prompt:
            "Landing line practice: \"Anyway, it made the morning better.\" or \"I still laugh about it.\" Say one true landing.",
          successCue:
            "You chose a small true moment and named a simple landing line.",
        },
        {
          id: "d09-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Use this shape: where you were, the small spark or snag, what changed, the landing.",
            "Tell the story once with no timer. Notice where it sprawled.",
            "Tell it again in about 30 seconds. Cut background, keep one vivid detail.",
            "Tell it a third time, then immediately ask a related question back.",
            "If you start performing, lower the volume and add one ordinary detail.",
          ],
          prompt:
            "Story seeds: coffee shop — a tiny mix-up or a kind stranger. Date — something you noticed on the way over. Coworker — a small save or a funny snag. Friend — a moment from the weekend. End with \"Has anything like that happened to you lately?\"",
          successCue:
            "The third telling stayed near 30 seconds, landed, and returned the floor with a question.",
        },
        {
          id: "d09-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record a 30-second story on camera or voice, unrehearsed after choosing the seed.",
            "Watch or listen. Mark the second the story should have ended.",
            "Record a second take. Start closer to the spark. Keep one sensory detail.",
            "On the second take, add the question back after the landing.",
            "Keep the take that a friend could follow and that still sounds like talk.",
          ],
          prompt:
            "Lab prompt: Tell a 30-second true story that begins \"Something small happened on the way here...\" or \"This morning, briefly...\" Land, then ask about their day.",
          successCue:
            "The second take is tighter, includes one vivid detail, and ends by giving the floor back.",
        },
        {
          id: "d09-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "In one real conversation, wait for a natural opening. Do not force a story.",
            "Tell one 30-second true moment that fits the thread.",
            "Land, then ask about their experience.",
            "If they pick up the story, listen. Do not add a second story yet.",
            "Afterward, note whether you stopped in time.",
          ],
          prompt:
            "Micro-rep: Share one small true beat — a commute moment, a kitchen fail, a kind coworker — then ask \"How's your morning been?\"",
          successCue:
            "You told one short live story and returned the conversation to the other person.",
        },
      ],
      quickBlocks: [
        {
          id: "d09-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Recall one tiny true moment.",
            "Say only the landing line.",
          ],
          prompt: "\"Anyway, it made the morning better.\"",
          successCue: "You have a small story seed and a landing.",
        },
        {
          id: "d09-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Tell the story in about 30 seconds.",
            "Land, then ask a question back.",
          ],
          prompt:
            "\"Something small happened this morning...\" Keep it true and short.",
          successCue: "The story landed and the floor went back.",
        },
        {
          id: "d09-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one later conversation.",
            "Plan one small true story and the question after it.",
          ],
          prompt:
            "Later: share one 30-second true beat, then ask about their day.",
          successCue: "You know the story and the return question.",
        },
      ],
    },
    {
      day: 10,
      title: "Natural Verbal Framing",
      subtitle: "Open a topic as an invitation, in ordinary language, and leave room to decline",
      researchNote:
        "Framing changes how the same information is received (Tversky & Kahneman, 1981). In conversation, the way you enter a topic — invitation, context, and tone — shapes whether the other person feels free to join. Linguistic style matching and plain speech often support rapport more than polished phrasing (Ireland & Pennebaker, 2010). Natural framing is an offer, not a steer.",
      whyItMatters:
        "How you open a subject can make a date, a catch-up, or a work chat feel easy or slightly managed. A clear, warm frame tells the other person what you are offering and leaves them room. Everyday language keeps the invitation human.",
      labMode: "voice",
      scorecard: [
        {
          id: "d10-invite",
          label: "Invitation quality",
          description: "The opening offered a topic and left the other person free to take it or not.",
        },
        {
          id: "d10-brevity",
          label: "Brevity",
          description: "The frame was short enough to say in one breath or two.",
        },
        {
          id: "d10-tone",
          label: "Tone",
          description: "The wording sounded warm and adult, not salesy or hedged into fog.",
        },
        {
          id: "d10-natural",
          label: "Naturalness",
          description: "You would actually say this to a friend, coworker, or date.",
        },
      ],
      fullBlocks: [
        {
          id: "d10-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Breathe. Say a blunt topic dump: \"We need to talk about weekend plans.\" Notice the pressure.",
            "Reframe it as an invitation: \"Want to figure out the weekend, or is later better?\"",
            "Say both versions. Keep the second one easy in the mouth.",
            "Drop extra hedges: \"I was just wondering if maybe possibly...\"",
            "Keep one simple courtesy, then the actual point.",
          ],
          prompt:
            "Pair: dump — \"So about Saturday.\" Invitation — \"Are you still up for Saturday, or did the week get away from you?\"",
          successCue:
            "The invitation version sounded easier and left a real choice.",
        },
        {
          id: "d10-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "For each scenario below, say a natural frame in one or two sentences.",
            "Include: a little context, the invitation, and an easy out.",
            "Avoid corporate phrasing and avoid canned openers. Use words you already own.",
            "If a frame sounds stiff, replace one abstract word with a concrete one.",
            "Last round: deliver each frame, then stop. Do not explain the frame.",
          ],
          prompt:
            "Scenarios: Coffee shop — ask to share a table or ask the barista for a recommendation. Date — suggest a walk after dinner. Coworker — ask for ten minutes on a stuck task. Friend — invite a catch-up without guilt. Example shape: \"I have a small ask — do you have ten minutes later, or is today packed?\"",
          successCue:
            "Each scenario got a short invitation with context and an easy out.",
        },
        {
          id: "d10-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record four frames, one per scenario, as if the person were in front of you.",
            "Play them back. Mark any line you would never say in real life.",
            "Rewrite those lines in plainer speech. Record a second take.",
            "Listen for tone: warm, clear, and unhurried.",
            "Keep the second take if it sounds more like you on a good day.",
          ],
          prompt:
            "Lab frames to say aloud: \"I grabbed an extra pastry — want half?\" / \"I'd like to keep talking — want to walk a bit?\" / \"Could I borrow you for ten minutes after lunch?\" / \"I've missed you — free for a call this week?\"",
          successCue:
            "The second take uses plainer language and still sounds like a clear invitation.",
        },
        {
          id: "d10-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "Choose one real invitation or topic-open today.",
            "Say it in the short frame: context, offer, easy out.",
            "Then stop talking and let them answer.",
            "If they decline or delay, thank them and leave the door unforced.",
            "Afterward, note whether the frame made the ask feel cleaner.",
          ],
          prompt:
            "Micro-rep: Make one real, low-stakes invitation — \"Want to walk after this?\" / \"Do you have ten minutes later?\" / \"Free for a catch-up this week?\"",
          successCue:
            "You made one live invitation in plain language and accepted the answer you got.",
        },
      ],
      quickBlocks: [
        {
          id: "d10-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Say one topic dump, then one invitation.",
            "Drop extra hedges.",
          ],
          prompt:
            "\"Are you still up for Saturday, or did the week get away from you?\"",
          successCue: "The invitation left a real choice.",
        },
        {
          id: "d10-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Pick two scenarios. Say a short frame for each.",
            "Include context, invitation, and an easy out.",
          ],
          prompt:
            "\"Could I borrow you for ten minutes after lunch, or is today packed?\"",
          successCue: "Both frames were short, plain, and easy to decline.",
        },
        {
          id: "d10-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one real invitation today.",
            "Write or say the short frame once.",
          ],
          prompt:
            "Later: make one low-stakes invitation and let them answer.",
          successCue: "You know the exact invitation you will make.",
        },
      ],
    },
    {
      day: 11,
      title: "Playful Warmth & Light Humor",
      subtitle: "Invite a little shared lightness without teasing at anyone's expense",
      researchNote:
        "Affiliative humor — warm, shared, and kind — supports closeness; aggressive or self-defeating humor tends to do the opposite (Martin, Puhlik-Doris, Larsen, Gray & Weir, 2003). Play signals work when both people can join, and shared laughter can mark social bonding. Light humor belongs with warmth and a genuine smile; it is an invitation, not a test.",
      whyItMatters:
        "A little play can make a conversation feel alive. The useful kind is observational, self-kind, and easy to decline. Humor that needs a target usually costs more warmth than it buys.",
      labMode: "both",
      scorecard: [
        {
          id: "d11-play",
          label: "Playfulness",
          description: "You offered a light, joinable beat rather than a routine or a roast.",
        },
        {
          id: "d11-warmth",
          label: "Warmth",
          description: "The humor stayed kind; the other person was not the punchline.",
        },
        {
          id: "d11-timing",
          label: "Timing",
          description: "The light beat fit the moment and did not interrupt a serious share.",
        },
        {
          id: "d11-kindness",
          label: "Kindness",
          description: "You could smile with them, including at your own small mishap.",
        },
      ],
      fullBlocks: [
        {
          id: "d11-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Recall a moment you laughed with someone, not at someone. Let a real smile arrive.",
            "Say a plain sentence, then a slightly lighter version. Keep both kind.",
            "Practice a self-kind line about a tiny mishap: spilled coffee, wrong turn, forgotten word.",
            "If the joke needs a victim, drop it.",
            "End with a warm face and an easy breath. Play starts from ease.",
          ],
          prompt:
            "Light pair: plain — \"I took the long way.\" Playful — \"I took the scenic route, which is a generous name for being lost.\"",
          successCue:
            "You found one light line that was kind, and a real smile came with it.",
        },
        {
          id: "d11-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "For each scenario, offer one playful-warm line and one follow-up that includes the other person.",
            "Use observation, shared situation, or gentle self-kindness. No teasing about looks, status, or insecurity.",
            "After each line, imagine they do not laugh. Practice a graceful continue: smile, then a normal question.",
            "If a line feels like a bit, make it smaller.",
            "Last round: say the line, smile, and leave space.",
          ],
          prompt:
            "Scenarios: Coffee shop — the pastry case is a serious decision. Date — you both arrived early. Coworker — the printer won again. Friend — you both forgot the name of the same movie. Offer one light line, then \"How's your morning been?\"",
          successCue:
            "Each scenario got a small, kind playful line and a normal way to continue if it did not land.",
        },
        {
          id: "d11-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record four light lines on camera, with a real smile and a relaxed gaze.",
            "Watch with sound off: did the face stay warm, or did it turn into a performance?",
            "Record a second take. Make the lines smaller and the smile more genuine.",
            "Add the graceful continue after one line, as if they only smiled politely.",
            "Keep the take that looks like someone you would enjoy sitting with.",
          ],
          prompt:
            "Lab lines: \"This menu is a personality test, and I'm failing the pastry section.\" / \"We both got here early — look at us, suspiciously responsible.\" / \"The printer and I are in a long-term disagreement.\" Then continue warmly.",
          successCue:
            "The second take looks warmer and less performed, and you practiced continuing if the joke stayed small.",
        },
        {
          id: "d11-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "Look for one light, shared moment today. Do not hunt for a joke.",
            "If the moment is easy, offer one small playful observation.",
            "Smile with them. If it stays quiet, continue kindly.",
            "Skip humor if the other person is stressed or sharing something tender.",
            "Afterward, note whether the lightness felt mutual.",
          ],
          prompt:
            "Micro-rep: In a real chat, offer one kind light line about the shared situation — weather, a long line, a tiny mix-up — then return to ordinary talk.",
          successCue:
            "You offered one live moment of playful warmth, or you wisely skipped it and stayed kind.",
        },
      ],
      quickBlocks: [
        {
          id: "d11-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Recall shared laughter. Let a real smile arrive.",
            "Say one self-kind light line.",
          ],
          prompt:
            "\"I took the scenic route, which is a generous name for being lost.\"",
          successCue: "The line stayed kind and the smile was real.",
        },
        {
          id: "d11-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Pick two scenarios. Offer one small playful line each.",
            "Practice continuing if they only smile politely.",
          ],
          prompt:
            "\"This menu is a personality test.\" Then: \"What are you in the mood for?\"",
          successCue: "The humor stayed light and easy to leave.",
        },
        {
          id: "d11-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one later conversation.",
            "Plan to notice a shared light moment, not to force a joke.",
          ],
          prompt:
            "Later: if the moment is easy, offer one kind observation about the shared situation.",
          successCue: "You know you will keep humor mutual and optional.",
        },
      ],
    },
    {
      day: 12,
      title: "Reading the Room & Handling Cold or Distracted Listeners",
      subtitle: "Notice energy, shorten the bid, and leave a graceful out",
      researchNote:
        "Rapport is visible in coordinated attention, posture, and responsiveness (Tickle-Degnen & Rosenthal, 1990; Hall and colleagues on nonverbal rapport). Empathic accuracy includes noticing when interest is low or attention is elsewhere (Ickes, 1993). Ethical social skill includes reading a no, a hurry, or a distraction and adjusting — shortening, pausing, or closing — without chasing.",
      whyItMatters:
        "Not every conversation wants more of you. Reading the room protects warmth: you stay kind, you stop spending energy on a closed door, and you leave the other person their dignity. This is especially important on dates and in busy everyday encounters.",
      labMode: "both",
      scorecard: [
        {
          id: "d12-cues",
          label: "Cue reading",
          description: "You noticed pace, gaze, phone, body angle, or short answers.",
        },
        {
          id: "d12-flex",
          label: "Flexibility",
          description: "You shortened, paused, or changed course when the energy dropped.",
        },
        {
          id: "d12-respect",
          label: "Respect",
          description: "You offered an out and did not pressure a distracted or cool listener.",
        },
        {
          id: "d12-recover",
          label: "Recovery",
          description: "You stayed warm and steady after a flat response.",
        },
      ],
      fullBlocks: [
        {
          id: "d12-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Breathe. Recall a recent conversation that felt flat. No blame.",
            "Name two cues you remember: short answers, looking away, phone, hurry, cool tone.",
            "Say one graceful line out loud: \"I'll let you get back to it.\"",
            "Relax the urge to win the moment back.",
            "Remind yourself: a kind exit is a social skill.",
          ],
          prompt:
            "Reset line: \"I can notice the room and stay kind.\" Then practice: \"No worries — I'll catch you later.\"",
          successCue:
            "You named real cues and said a graceful out without sounding wounded.",
        },
        {
          id: "d12-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "For each scenario, name the likely cue, then choose: shorten, pause, or close.",
            "Write or say a one-sentence response that matches that choice.",
            "Practice a cold listener: fewer words, warmer tone, no extra bid.",
            "Practice a distracted listener: \"Want to finish this later?\"",
            "Last round: if they re-engage, you may continue. If not, you close cleanly.",
          ],
          prompt:
            "Scenarios: Barista is slammed — keep the order kind and brief. Date gives short answers and checks the time — offer an easy close. Coworker is typing while you talk — \"Want me to come back?\" Friend is distracted on a call — \"Sounds like a bad moment; later?\"",
          successCue:
            "Each scenario got a cue, a choice, and a short respectful line.",
        },
        {
          id: "d12-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record yourself handling two scenarios: a cold listener and a distracted listener.",
            "On camera, keep a warm face even while you shorten the bid.",
            "Play back. Check for chasing: extra jokes, extra questions, or a wounded tone.",
            "Record a second take. Make the close cleaner and the face kinder.",
            "Optional: watch ten seconds of a public interview on mute and name three engagement cues.",
          ],
          prompt:
            "Lab lines: \"You seem in the middle of something — want to pause here?\" / \"I'll let you go. Good to see you.\" / \"If now's not great, I'm around later.\" Say each as if you mean the out.",
          successCue:
            "The second take closes cleanly, stays warm, and does not chase.",
        },
        {
          id: "d12-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "In one real interaction, watch for engagement: questions back, body angle, pace.",
            "If energy is good, continue as usual.",
            "If energy is low, shorten your next line and offer an out.",
            "Do not take a busy barista or a tired friend as a verdict on you.",
            "Afterward, note one cue you caught in time.",
          ],
          prompt:
            "Micro-rep: If someone is rushed or cool, say a shorter kind line and let them go — for example, \"Looks like a busy morning — thanks anyway.\"",
          successCue:
            "You adjusted once to the room, either by continuing with interest or by closing kindly.",
        },
      ],
      quickBlocks: [
        {
          id: "d12-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Recall one flat conversation and two cues.",
            "Say one graceful out.",
          ],
          prompt: "\"I'll let you get back to it.\"",
          successCue: "The out sounded kind and unforced.",
        },
        {
          id: "d12-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Handle one cold and one distracted scenario.",
            "Shorten, then close or offer a later.",
          ],
          prompt:
            "\"You seem in the middle of something — want to pause here?\"",
          successCue: "You offered an out without chasing.",
        },
        {
          id: "d12-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Commit to watching engagement in one later interaction.",
            "Plan a shorter line if the room is cool.",
          ],
          prompt:
            "Later: if someone is rushed, keep it brief and kind.",
          successCue: "You know you will read first and adjust.",
        },
      ],
    },
    {
      day: 13,
      title: "Full 1-on-1 Flow Integration",
      subtitle: "Put warmth, listening, follow-ups, a short story, and a clean close in one conversation",
      researchNote:
        "Conversation is a turn-taking system: people coordinate who speaks, when, and how a turn ends (Sacks, Schegloff & Jefferson, 1974; Duncan, 1972). Flow in a 1-on-1 comes from responsiveness across turns — warmth, catching what was said, a follow-up, a small share, and a respectful close. Integration practice helps skills transfer from isolated drills into a living exchange.",
      whyItMatters:
        "Real chemistry is rarely one skill at a time. Day 13 asks you to run the whole loop: arrive warm, listen, ask, share briefly, notice the room, and close well. A simulated 1-on-1 with your phone is rehearsal for the real thing later today.",
      labMode: "both",
      scorecard: [
        {
          id: "d13-flow",
          label: "Flow",
          description: "Turns connected; the conversation moved without long stalls or takeovers.",
        },
        {
          id: "d13-listen",
          label: "Listening",
          description: "You reflected or followed their thread at least once.",
        },
        {
          id: "d13-questions",
          label: "Follow-ups",
          description: "At least one question used a detail they offered.",
        },
        {
          id: "d13-warmth",
          label: "Warmth",
          description: "Greeting, face, and voice stayed kind through the exchange.",
        },
        {
          id: "d13-close",
          label: "Close",
          description: "You ended cleanly, with appreciation and no chase.",
        },
      ],
      fullBlocks: [
        {
          id: "d13-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Sigh, plant the feet, and let a real small smile arrive.",
            "Say the loop out loud: arrive, listen, follow up, share briefly, close.",
            "Hum once for resonance. Soften the gaze toward the lens.",
            "If nerves show up, use the Day 8 line: \"I'm interested.\"",
            "Take one breath and begin as if someone just sat down.",
          ],
          prompt:
            "Loop line: \"Arrive warm. Catch what they said. Ask one more thing. Share a little. Close cleanly.\"",
          successCue:
            "You can say the loop from memory and your body is ready to start.",
        },
        {
          id: "d13-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Run a spoken 1-on-1 simulation. You play both sides, or you answer as yourself and invent a plausible other person.",
            "Choose a setting: coffee, first date, coworker hallway, or friend catch-up.",
            "Complete six turns: greeting, their share, your reflection, your follow-up, your short story, your close.",
            "Keep their invented answers ordinary. Do not make them unrealistically impressed.",
            "Run the loop a second time in a different setting. Change only the details.",
          ],
          prompt:
            "Setting cards: Coffee — they mention a busy morning. Date — they mention a recent trip or a favorite neighborhood. Coworker — they mention a slipped deadline. Friend — they mention a tiring week. Run the six-turn loop.",
          successCue:
            "You completed at least one six-turn loop with a reflection, a follow-up, a short share, and a close.",
        },
        {
          id: "d13-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record a 90-second simulated 1-on-1 on camera. Speak both your lines and a simple stand-in for theirs, or leave pauses where they would talk.",
            "Include: warm greeting, one reflection, one follow-up, one 20–30 second story, one close.",
            "Watch once. Score yourself lightly on flow, listening, and warmth.",
            "Record a second 90-second take. Fix only the weakest part.",
            "Keep the take that feels most like a real conversation you would want to be in.",
          ],
          prompt:
            "Lab open: \"Hi — good to see you. How's your day been so far?\" Then run the loop and close with \"I'm glad we got a minute. Take care.\"",
          successCue:
            "The second take is smoother in the weakest spot and still includes the full loop.",
        },
        {
          id: "d13-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "Have one real 1-on-1 today, even if it is only three minutes.",
            "Run as much of the loop as the moment allows: warm arrival, listen, one follow-up, optional short share, clean close.",
            "If the room cools, use Day 12: shorten and offer an out.",
            "Do not force all six turns into a hallway hello.",
            "Afterward, note which part of the loop felt most natural.",
          ],
          prompt:
            "Micro-rep: In a real coffee chat, date, hallway talk, or friend catch-up, arrive warmly, ask one follow-up, and close with appreciation.",
          successCue:
            "You completed a real mini-loop: warm arrival, at least one follow-up, and a clean close.",
        },
      ],
      quickBlocks: [
        {
          id: "d13-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Sigh, smile, soften the gaze.",
            "Say the loop once.",
          ],
          prompt:
            "\"Arrive warm. Catch. Ask. Share a little. Close.\"",
          successCue: "The loop is in mind and the body is ready.",
        },
        {
          id: "d13-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Run one six-turn simulated loop in a chosen setting.",
            "Keep their answers ordinary.",
          ],
          prompt:
            "\"Hi — good to see you. How's your day been so far?\" Then run the loop.",
          successCue: "You completed greeting, follow-up, short share, and close.",
        },
        {
          id: "d13-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one real 1-on-1 later today.",
            "Plan arrival, one follow-up, and the close.",
          ],
          prompt:
            "Later: arrive warmly, ask one follow-up, and close with appreciation.",
          successCue: "You know the real conversation and the three beats.",
        },
      ],
    },
    {
      day: 14,
      title: "Unrehearsed Capstone & Day 1 vs Day 14 comparison",
      subtitle: "Record a fresh 60-second baseline, then compare it kindly with Day 1",
      researchNote:
        "Deliberate practice improves skill when reps are specific, feedback is available, and the learner reviews performance (Ericsson, Krampe & Tesch-Römer, 1993). A same-prompt comparison — Day 1 versus Day 14 — makes transfer visible. The useful question is which behaviors changed: gaze, breath, pause, warmth, listening, and ease. Growth is measured in ordinary conversation, not in a new persona.",
      whyItMatters:
        "The sprint ends the way it began: unrehearsed, private, and brief. Comparing the two clips shows what practice actually changed. The last step is taking that easier presence into one real conversation, then deciding what you will keep.",
      labMode: "camera",
      scorecard: [
        {
          id: "d14-ease",
          label: "Ease on arrival",
          description: "Compared with Day 1, the first ten seconds look or sound more settled.",
        },
        {
          id: "d14-gaze",
          label: "Warm eye contact",
          description: "Gaze is more available and kind, with natural glances away.",
        },
        {
          id: "d14-voice",
          label: "Voice and pace",
          description: "Breath, resonance, pause, or variety improved without sounding performed.",
        },
        {
          id: "d14-warmth",
          label: "Warmth",
          description: "A genuine smile or affable presence shows up more readily than on Day 1.",
        },
        {
          id: "d14-transfer",
          label: "Transfer",
          description: "You can name one skill you will keep using in real 1-on-1s.",
        },
      ],
      fullBlocks: [
        {
          id: "d14-full-warmup",
          title: "Warm-Up & State Reset",
          minutes: 2,
          kind: "warmup",
          instructions: [
            "Repeat the Day 1 reset: feet, longer exhale, shoulders down, jaw soft.",
            "Add the skills you want available: supported breath, a real small smile, a soft gaze.",
            "Do not watch Day 1 yet. Arrive first.",
            "Say the Day 1 reset line, then the Day 8 readiness line.",
            "Look at the lens as if a friend just sat down.",
          ],
          prompt:
            "Capstone reset: \"I'm here. I can take my time. I'm interested.\" Then lift your gaze to the lens.",
          successCue:
            "You arrived with the Day 1 reset plus at least one skill from the sprint.",
        },
        {
          id: "d14-full-core",
          title: "Core Skill Drill",
          minutes: 5,
          kind: "core",
          instructions: [
            "Answer the Day 1 prompt unrehearsed, about 60 seconds. No script.",
            "Then answer the Day 1 camera prompt, also unrehearsed.",
            "Notice what is easier than Day 1: pause, warmth, breath, story, or ease.",
            "Name one skill that still wants practice. Keep it specific.",
            "Do not chase a perfect capstone. Chase an honest one.",
          ],
          prompt:
            "Capstone prompts: \"What has your week actually been like?\" and \"Tell me about a small good thing from the last few days.\" Speak as you would to a friend catching up.",
          successCue:
            "You gave two unrehearsed answers and named one gain plus one remaining edge.",
        },
        {
          id: "d14-full-lab",
          title: "Voice/Camera Lab Rep",
          minutes: 5,
          kind: "lab",
          instructions: [
            "Record a new unrehearsed 60-second clip with the same framing as Day 1: eye level, mid-chest up.",
            "Use the same camera prompt as Day 1. Do not restart for polish.",
            "Watch Day 1 once, then Day 14 once. Sound off first, then sound on.",
            "Compare only behaviors: gaze, posture, smile, pace, fillers, warmth, ease.",
            "Write three private notes: what changed, what stayed, what you will practice next.",
            "Keep both clips on your device. They are for you.",
          ],
          prompt:
            "Camera prompt, same as Day 1: \"Tell me about a small good thing from the last few days.\" Speak to the lens as if to a friend across a coffee table.",
          successCue:
            "You have a Day 14 clip and three comparison notes that name behaviors, not self-worth.",
        },
        {
          id: "d14-full-world",
          title: "Real-World Micro-Rep",
          minutes: 4,
          kind: "world",
          instructions: [
            "Have one real conversation today using the full loop in a light way.",
            "Arrive warm, listen, ask one follow-up, share briefly if it fits, close cleanly.",
            "If nerves show up, reappraise and begin anyway.",
            "Afterward, write one sentence: what you will keep doing next week.",
            "Thank yourself for showing up. The sprint is practice, and practice continues in ordinary life.",
          ],
          prompt:
            "Micro-rep: In a real coffee chat, date, hallway talk, or friend catch-up, run a short warm loop and notice one way you are easier to talk with than on Day 1.",
          successCue:
            "You completed one real conversation and named one skill you will keep.",
        },
      ],
      quickBlocks: [
        {
          id: "d14-quick-warmup",
          title: "Short Warm-Up",
          minutes: 1,
          kind: "warmup",
          instructions: [
            "Day 1 reset plus a real small smile.",
            "Look at the lens as if a friend arrived.",
          ],
          prompt: "\"I'm here. I can take my time. I'm interested.\"",
          successCue: "You arrived settled enough to record or speak.",
        },
        {
          id: "d14-quick-core",
          title: "One Core Rep",
          minutes: 2,
          kind: "core",
          instructions: [
            "Optional: record a 60-second unrehearsed capstone clip.",
            "If Day 1 exists, compare one behavior only.",
          ],
          prompt:
            "\"Tell me about a small good thing from the last few days.\"",
          successCue: "You completed an unrehearsed capstone answer and noted one change.",
        },
        {
          id: "d14-quick-world",
          title: "One Micro-Rep",
          minutes: 2,
          kind: "world",
          instructions: [
            "Choose one real conversation today.",
            "Plan a warm arrival, one follow-up, and one skill to keep.",
          ],
          prompt:
            "Later: run a short warm loop, then write the skill you will keep.",
          successCue: "You know the conversation and the skill you are taking forward.",
        },
      ],
    },
  ],
};
