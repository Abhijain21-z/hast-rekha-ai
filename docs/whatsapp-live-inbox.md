# WhatsApp Live Inbox — setup aur operations

Yeh document Hast Rekha AI ke WhatsApp Live Inbox ko production mein chalane ke
liye hai. Isme Meta Developer Portal ke exact steps, Make.com coexistence,
Gemini key, testing aur troubleshooting sab hai.

---

## 1. Kya bana hai

- **Incoming replies save hoti hain.** Jab koi customer business number par
  WhatsApp karta hai, message Postgres mein save hota hai aur admin inbox mein
  live dikhta hai.
- **AI auto-reply.** Gemini 2.5 Flash pehle try hota hai. Agar `GEMINI_API_KEY`
  nahi hai ya Gemini fail ho jaye, to existing OpenAI-compatible
  (`AI_CHAT_*`) fallback chalta hai. Dono fail hon to ek safe fallback message
  jata hai.
- **Manual admin reply.** Inbox se owner khud reply kar sakta hai. Manual reply
  ke baad us chat ka AI 30 minute ke liye pause ho jata hai, taaki AI owner ki
  baat ke upar na bole.
- **AI on/off.** Har conversation ka permanent AI toggle bhi hai.
- **Delivery status.** Sent / delivered / read / failed ticks dikhte hain.
- **Make.com templates.** Make.com sirf templates send karta hai; woh waise hi
  chalta rahega. Meta ke status webhook se template ka placeholder inbox mein
  aa jata hai. Optional HTTP module se template ka exact content bhi log kar
  sakte hain.
- **Opt-out.** `STOP` par marketing messages band, `START` par wapas on.
- **Search + unread badges.** Naam, number ya last message se search.

**Important:** Is project mein Supabase nahi hai. Yeh Postgres + Drizzle stack
hai. Isliye Supabase RLS/Realtime ki jagah:

- security = server-side admin-key auth (browser ko DB credentials nahi milte)
- live updates = 3–4 second polling

Yeh production ke liye kaafi hai. Agar future mein true websocket/Realtime
chahiye, tab alag se add karenge.

---

## 2. One-time setup

### 2.1 Vercel environment variables

Vercel → Project → **Settings → Environment Variables → Production** mein yeh
add karein (jo pehle se hain unhe dobara mat banayein):

| Key | Value | Zaroori? |
| --- | --- | --- |
| `WHATSAPP_ACCESS_TOKEN` | Meta ka permanent access token | Pehle se hai |
| `WHATSAPP_PHONE_NUMBER_ID` | WhatsApp phone number id | Pehle se hai |
| `WHATSAPP_BUSINESS_ACCOUNT_ID` | WABA id | Pehle se hai |
| `WHATSAPP_API_VERSION` | e.g. `v23.0` | Pehle se hai |
| `WHATSAPP_APP_SECRET` | Meta App → Settings → Basic → App Secret | Haan |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | Koi lamba random string | Haan |
| `GEMINI_API_KEY` | https://aistudio.google.com/apikey se | Recommended |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Optional |
| `WHATSAPP_OUTBOUND_SECRET` | Koi lamba random string | Optional (Make.com logging) |
| `REVIEWS_ADMIN_KEY` | Admin inbox ka key | Pehle se hai |
| `AI_CHAT_API_KEY` / `AI_CHAT_BASE_URL` / `AI_CHAT_MODEL` | Existing fallback | Pehle se hai |

**Kabhi bhi `GEMINI_API_KEY` ko `NEXT_PUBLIC_` prefix mat lagayein.** Woh
server-only secret hai.

Agar `GEMINI_API_KEY` nahi daal pa rahe, phir bhi inbox aur bot chalega —
existing `AI_CHAT_*` fallback use hoga. Gemini 2.5 Flash ke liye key add
karna best hai.

### 2.2 Deploy

```bash
npx vercel deploy --prod --yes --scope abhijaintechnical-1027s-projects
```

Deploy ke waqt `vercel-build` automatically
`db/migrations/2026-11-07_add_whatsapp_inbox.sql` chala deta hai. Yeh do tables
banata hai:

- `whatsapp_conversations`
- `whatsapp_messages`

Agar local DB par migration chalani ho:

```bash
npm run migrate
```

### 2.3 Meta Developer Portal — exact steps

> Pehle 2.2 wala deploy kar lein. Meta verification ke waqt live URL hona
> chahiye.

1. **https://developers.facebook.com/apps/** kholein.
2. Woh app select karein jisme yeh WhatsApp business number juda hai.
3. Left sidebar → **WhatsApp → Configuration**.
4. **Webhook** section → **Edit**.
5. **Callback URL** mein exact yeh daalein:

   ```
   https://www.hastrekhaai.online/api/whatsapp/webhook
   ```

   - `https` hona chahiye
   - end mein `/` mat lagayein
   - spelling exact honi chahiye

6. **Verify token** mein Vercel wale `WHATSAPP_WEBHOOK_VERIFY_TOKEN` ki exact
   value paste karein. Quotes, spaces ya newline mat lagayein.
7. **Verify and save** dabayein. Meta ek GET request bhejta hai; app challenge
   return karta hai. Agar fail ho to section 5 dekhein.
8. **Webhook fields** → **Manage** → `messages` subscribe karein. Yeh
   incoming messages aur delivery statuses ke liye zaroori hai.
   Optional: `message_template_status_update`.
9. Agar app **Development mode** mein hai:
   - **WhatsApp → API Setup** kholein
   - **To** field mein apna test WhatsApp number add karein
   - Sirf added numbers hi message kar sakte hain
   - Real customers ke liye app ko **Live** karein aur business verification
     complete karein
10. **Make.com ko chhedne ki zaroorat nahi.** Woh templates Graph API se
    bhejta hai; woh Meta webhook nahi sun raha. Isliye callback URL badalne se
    Make.com ka sending ya Google Sheet update nahi rukega.

**Ek hi Meta app par ek hi callback URL hota hai.** Agar aapke kisi doosre
system ne bhi isi Meta app ka webhook use kiya hua hai, to woh system affect
hoga. Aapne bataya Make.com webhook nahi sun raha, isliye yahan koi problem
nahi.

### 2.4 Make.com — sending waisa hi rahega

Make.com scenario mein koi change zaroori nahi hai. Woh pehle ki tarah
WhatsApp template bhejta rahega.

Meta ke status webhook se inbox mein automatically yeh placeholder aayega:

```
[Template sent via Make.com]
```

Isse aapko dikhega ki kis number ko template gaya, lekin template ka actual
text nahi dikhega. Agar actual text bhi chahiye, to neeche wala optional step
karein.

> **Number format:** Free Users aur Pro Users sheet ka WhatsApp column ab
> `91XXXXXXXXXX` (country code + 10-digit) likhta hai. Header ko deliberately
> `WhatsApp (10-digit)` hi rakha gaya hai taaki Make.com ki existing mapping na
> toote. Make.com ke WhatsApp module mein yahi column map karein aur number ke
> aage `+` mat lagayein.

#### Optional: Make.com se template content log karna

1. Make.com scenario mein WhatsApp "Send a Message" module ke **baad** ek
   **HTTP → Make a request** module lagayein.
2. URL:

   ```
   https://www.hastrekhaai.online/api/whatsapp/outbound-log
   ```

3. Method: **POST**
4. Headers:

   ```
   Content-Type: application/json
   x-outbound-secret: <WHATSAPP_OUTBOUND_SECRET ki value>
   ```

5. Body type: **Raw / JSON**

   ```json
   {
     "waId": "{{phone}}",
     "name": "{{name}}",
     "templateName": "{{templateName}}",
     "body": "{{renderedMessage}}",
     "providerMessageId": "{{messageId}}",
     "sentAt": "{{timestamp}}",
     "markFollowup": true
   }
   ```

   Make.com ke UI mein `{{...}}` ki jagah previous WhatsApp module ke output
   fields click karke map karein:

   - `waId` → recipient phone (country code ke saath, e.g. `919876543210`).
     Sirf 10 digit bhi de sakte hain; endpoint `91` khud lagata hai.
   - `name` → optional customer name
   - `templateName` → template ka naam
   - `body` → rendered template text (agar available ho)
   - `providerMessageId` → WhatsApp response ka message id
     (`messages[0].id`). Yeh **important** hai, isse duplicate bubbles nahi
     bante.
   - `sentAt` → optional ISO timestamp

6. HTTP module ka error handler **Ignore** rakhein. Logging fail ho to bhi
   template send aur scenario fail na ho.
7. `WHATSAPP_OUTBOUND_SECRET` Vercel mein set karein aur redeploy karein.

Yeh endpoint sirf log karta hai — WhatsApp send nahi karta. Make.com ka
original send module hi asli sender hai.

#### Follow-up Sent column ko sahi rakhna (zaroori)

Make.com template bhejta hai, isliye app ko apne aap nahi pata chalta. App ka
daily sheet sync **"Follow-up Sent" column database se rewrite karta hai**. Agar
Make.com wapas nahi likhta, to column dobara `No` ho jata hai aur agla Make.com
run usi reader ko phir message kar deta hai (duplicate).

Make.com mein dono kaam karein:

1. WhatsApp module ke baad **Google Sheets → Update a row** lagayein aur usi
   row ka **Follow-up Sent (IST)** column send time par set karein. Isse turant
   agla Make.com run us row ko skip karega.
2. Usi HTTP module mein `"markFollowup": true` bhejein (ya `templateName`
   `pro_followup` se shuru ho — endpoint khud detect kar leta hai). Isse
   `readings.followup_sent_at` set hota hai aur app ka agla sheet sync timestamp
   ko `No` se overwrite nahi karta.

Agar koi batch pehle hi bina marking ke bhej diya gaya hai, to owner key se
repair kar sakte hain:

```bash
curl -X POST "https://www.hastrekhaai.online/api/admin/mark-followup-bulk?key=<OWNER_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"phones":["919876543210"],"sentAt":"2026-11-07T16:23:19.000Z","syncSheet":true}'
```

`syncSheet: true` turant "Free Users" tab ko refresh kar deta hai.

### 2.5 Gemini 2.5 Flash key

1. **https://aistudio.google.com/apikey** kholein.
2. **Create API key** dabayein.
3. Vercel → Settings → Environment Variables → `GEMINI_API_KEY` add karein.
4. Optional: `GEMINI_MODEL=gemini-2.5-flash`.
5. Redeploy karein.

Agar key nahi hai:

- Bot phir bhi chalega (existing `AI_CHAT_*` fallback)
- Logs mein `[whatsapp-chat] Gemini failed` dikh sakta hai
- Inbox par koi asar nahi

---

## 3. Inbox kaise use karein

Admin URL:

```
https://www.hastrekhaai.online/admin/inbox?key=<REVIEWS_ADMIN_KEY>
```

Key wahi hai jo `/admin/free-users` ke liye use hoti hai. `/admin/free-users`
page ke bottom-right par **💬 WhatsApp Inbox** ka floating button bhi hai.

- **Left list:** sab conversations, newest first. Green badge = unread.
- **Search:** naam, number ya last message se.
- **Chat open karein:** unread automatically read ho jata hai.
- **AI On / Pause AI:** header mein. Pause karne par AI us chat mein reply
  band kar deta hai. Resume karne par turant on.
- **Manual reply:** neeche message likhkar Enter. Manual reply ke baad AI 30
  minute pause rehta hai.
- **Ticks:**
  - single check = sent
  - double check = delivered
  - blue double check = read
  - red = failed
- **Template:** Make.com wale template par "Template: naam" badge dikhta hai.
- **Opted out:** `STOP` karne wale customer par red badge.
- **Open in WhatsApp:** header ke external-link icon se `wa.me` chat khul
  jati hai.
- **Test/spam chat delete:** admin API se (UI button abhi nahi hai). Neeche
  section 3.1 dekhein.

Polling:

- conversation list: har 4 second
- open chat: har 3 second
- browser tab hidden ho to polling ruk jati hai

### 3.1 Test ya spam conversation delete karna

Sirf admin key se chalta hai. Conversation ke saath uske messages bhi delete
hote hain, aur us phone ki AI short-term history clear ho jati hai. Marketing
opt-in (`whatsapp_subscribers`) ko yeh nahi chhedta.

1. Inbox API se conversation ka `id` nikaalein:

   ```bash
   curl -H "x-admin-key: <ADMIN_KEY>" \
     https://www.hastrekhaai.online/api/admin/inbox
   ```

2. Delete karein:

   ```bash
   curl -X POST \
     -H "x-admin-key: <ADMIN_KEY>" \
     -H "Content-Type: application/json" \
     -d '{"conversationId":"<UUID>"}' \
     https://www.hastrekhaai.online/api/admin/inbox/delete
   ```

Response: `{"ok":true,"conversationId":"..."}`. Galat id par `400`, na mile to
`404`.

---

## 4. Test checklist

1. Deploy complete hone ke baad Meta webhook verify karein (section 2.3).
2. Apne personal WhatsApp se business number ko **"Hi"** bhejein.
3. 3–4 second mein inbox mein chat aani chahiye.
4. Agar AI on hai aur Gemini/fallback configured hai, to ~10 second mein AI
   reply aana chahiye.
5. Inbox se manually reply karein. Phone par message aana chahiye. Header par
   **AI paused** dikhna chahiye.
6. `STOP` bhejein → opt-out confirmation, AI off.
7. `START` bhejein → chat fir se on.
8. Vercel → Deployments → Functions → Logs mein errors check karein.

---

## 5. Troubleshooting

### Meta "Verify and save" fail ho raha hai

- Callback URL exact hona chahiye:
  `https://www.hastrekhaai.online/api/whatsapp/webhook`
- `WHATSAPP_WEBHOOK_VERIFY_TOKEN` Vercel Production mein set ho aur redeploy
  hua ho.
- Browser mein manually test karein:

  ```
  https://www.hastrekhaai.online/api/whatsapp/webhook?hub.mode=subscribe&hub.verify_token=<TOKEN>&hub.challenge=123
  ```

  Response `123` aana chahiye.
- `503` = env var missing.
- `403` = token mismatch.

### Message inbox mein nahi aa raha

- Meta webhook fields mein `messages` subscribed hai?
- `WHATSAPP_APP_SECRET` Meta app ke App Secret se match karta hai? Galat
  secret par POST `403` deta hai.
- App Development mode mein hai? Test number add kiya?
- Vercel logs mein `[whatsapp] persistence failed` dekhein.
- Migration chali? Deploy build logs mein
  `2026-11-07_add_whatsapp_inbox.sql` check karein. Local par `npm run migrate`.

### AI reply nahi aa raha

- Us chat ka AI **On** hai? Header par "AI paused" ya "AI Off" to nahi?
- `GEMINI_API_KEY` ya `AI_CHAT_*` set hai?
- 24-hour window: Meta free-form reply sirf user ke last message ke 24 ghante
  ke andar allow karta hai. Inbound ke turant baad bot reply karta hai, isliye
  normally okay. 24 ghante baad manual reply fail hoga — pehle Make.com se
  approved template bhejein.
- Logs: `[whatsapp-chat] Gemini failed`, `fallback LLM failed`.
- Gemini key ke liye `GEMINI_MODEL=gemini-2.5-flash` check karein.

### Template `failed` — `Business eligibility payment issue`

Yeh Meta ka business/payment side error (error code 131042) hai, code ka nahi.
Inbox mein template bubble red failed dikhega aur error
`Business eligibility payment issue` hoga. Iska matlab Meta ne WhatsApp
template send reject kar diya — outgoing messages billing/payment ki wajah se
block hain.

Fix (order mein karein):

1. **Meta Business Suite** → **Settings** → **Billing & Payments** →
   **Accounts** → **WhatsApp Business Accounts**.
2. Woh WABA select karein jisme yeh phone number hai → **three dots (...)** →
   **View Details**.
3. **Payment method** check karein. Sirf Business Suite mein card add karna
   kaafi nahi hai — card ko is specific WABA se **link** karna padta hai.
   Missing ho to **Add Payment Method** karke dono steps complete karein.
4. **Outstanding dues** check karein. Koi failed/pending charge ho to clear
   karein. Card expired, insufficient funds, ya bank ne international charge
   block kiya ho to naya card lagayein.
5. **Tax information** bharein: **Business Manager** → **Settings** →
   **Business Info** → **Tax Information** (GST/VAT/tax ID jo apply ho).
   Yeh commonly missed step hai.
6. **Timezone/currency** check karein: WABA settings mein India timezone aur
   INR. Galat setting billing block kar sakti hai.
7. **WhatsApp Manager** → **Overview** → account status, messaging limit aur
   quality rating check karein. WABA restricted/suspended ho to appeal karein.
8. **Phone number verify karein:** WhatsApp Manager → **Phone numbers** →
   apna number select karein. `code_verification_status` **EXPIRED** dikh
   raha hai to **Verify / Complete verification** karke OTP dobara verify
   karein.
9. Fix ke baad Make.com se pehle **1–2 numbers** par test karein, phir sab par
   bhejein. Inbox mein naya status aayega.

Jab tak yeh fix nahi hota, Make.com template sends fail hote rahenge. Inbox
phir bhi har attempt ka record dikhata hai, isliye pata chalta hai kis-kis ko
template nahi gaya.

### `Message undeliverable`

Yeh Meta ka error 131026 hai. Iska matlab message recipient tak nahi pahuncha.
Common causes:

- Number mein country code missing (10-digit number bhej diya). Sheet ab
  `91XXXXXXXXXX` format likhti hai; Make.com mein wahi column map karein.
- Number WhatsApp par registered nahi hai, ya user ne WhatsApp account delete
  kar diya hai.
- User ne aapko block kiya hai, ya frequency cap lag gaya hai.

Pehle country code fix karein, phir us specific number ko WhatsApp par manually
check karein. Agar number valid hai aur phir bhi undeliverable hai to Make.com
ke WhatsApp module ka output aur inbox ka exact error dekhein.

### Manual reply fail ho raha hai

- 24-hour window khatam ho gaya ho to Meta error dega. Pehle approved template
  bhejein (Make.com se), phir free-form reply karein.
- `WHATSAPP_ACCESS_TOKEN` / `WHATSAPP_PHONE_NUMBER_ID` check karein.
- Inbox mein red failed bubble par exact error dikhega.

### Duplicate bubbles

- Meta retries `provider_message_id` se dedupe hote hain.
- Make.com outbound-log mein `providerMessageId` map karein. Bina id ke har
  call naya row banata hai.

### Make.com ka kaam ruk gaya?

- Callback URL change sirf Meta **incoming webhook** ko affect karta hai.
  Make.com ka Graph API sending aur Google Sheet update nahi rukta.
- Agar Make.com mein koi scenario Meta webhook **trigger** use kar raha hai,
  woh scenario ruk jayega. Aapne bataya woh nahi hai. Agar future mein ho, to
  Make.com webhook ko forwarder bana kar Hast Rekha tak bhejein.

### Inbox page "Not found" dikha raha hai

- `?key=` galat hai. Wahi `REVIEWS_ADMIN_KEY` / `OUTREACH_ADMIN_KEY` use
  karein jo free-users page ke liye chalti hai.

### Outbound log `503`

- `WHATSAPP_OUTBOUND_SECRET` Vercel mein set nahi hai. Set karke redeploy
  karein.

### Outbound log `401`

- Make.com header `x-outbound-secret` aur Vercel secret match nahi kar rahe.

### Sheet mein "Follow-up Sent" phir bhi `No`

- Make.com ne WhatsApp bheja, lekin Google Sheet row update nahi ki. Make.com
  scenario mein WhatsApp module ke baad **Google Sheets → Update a row** add
  karein.
- Make.com ne outbound-log call nahi kiya, ya body mein `markFollowup` nahi
  bheja. Endpoint ko `"markFollowup": true` bhejein (ya `templateName`
  `pro_followup...` rakhein).
- App ka daily sync sheet ko database se rewrite karta hai. DB mein
  `followup_sent_at` set nahi hua to column wapas `No` ho jata hai.
- Purana batch repair karne ke liye `/api/admin/mark-followup-bulk` use karein
  (`syncSheet: true` ke saath).

---

## 6. Security aur architecture

- **Webhook signature:** Meta ke `x-hub-signature-256` ko
  `WHATSAPP_APP_SECRET` se verify kiya jata hai. Production mein secret missing
  ho to endpoint `503` deta hai (fail closed).
- **Admin APIs:** `x-admin-key` header ya `?key=` — timing-safe compare.
- **Outbound log:** dedicated `WHATSAPP_OUTBOUND_SECRET`.
- **DB:** sirf server-side `DATABASE_URL`; browser ko kabhi DB credentials
  nahi milte.
- **Polling:** 3–4 second. Supabase Realtime nahi, kyunki project Postgres +
  Drizzle par hai.
- **Admin key URL mein hai:** strong key rakhein, screenshots share na karein.
  Leak ho to `REVIEWS_ADMIN_KEY` rotate karein.

---

## 7. Files

| File | Kaam |
| --- | --- |
| `src/db/schema.ts` | Drizzle tables |
| `db/migrations/2026-11-07_add_whatsapp_inbox.sql` | Tables + indexes |
| `src/lib/whatsapp.ts` | `normalizeWaId`, `phoneFromWaId`, raw sender, STOP/START |
| `src/lib/whatsapp-webhook.ts` | Meta payload parser |
| `src/lib/whatsapp-inbox.ts` | DB persistence, statuses, serializers |
| `src/lib/whatsapp-inbox-processor.ts` | Persist + AI reply orchestration |
| `src/lib/whatsapp-inbox-types.ts` | Shared API/UI types |
| `src/lib/gemini.ts` | Gemini 2.5 Flash client |
| `src/lib/whatsapp-chat.ts` | Gemini-first reply + fallback + history |
| `src/app/api/whatsapp/webhook/route.ts` | Meta GET verification + POST |
| `src/app/api/whatsapp/outbound-log/route.ts` | Optional Make.com logging |
| `src/app/api/admin/inbox/route.ts` | Conversation list / thread |
| `src/app/api/admin/inbox/send/route.ts` | Manual reply |
| `src/app/api/admin/inbox/ai/route.ts` | AI on/off |
| `src/app/api/admin/inbox/read/route.ts` | Mark read |
| `src/app/api/admin/inbox/delete/route.ts` | Test/spam chat delete |
| `src/app/admin/inbox/page.tsx` | Admin page |
| `src/app/admin/inbox/LiveInbox.tsx` | Live inbox UI |
| `src/app/admin/free-users/page.tsx` | Floating inbox link |
| `.env.example` | New env vars |
