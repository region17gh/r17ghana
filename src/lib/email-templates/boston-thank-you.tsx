import { Body, Button, Container, Head, Heading, Html, Img, Link, Preview, Text } from "@react-email/components";
import type { TemplateEntry } from "./registry";
import { emailTheme as s } from "./theme";

const HEARD = [
  "The call to act: move from conversation to concrete investment in Ghana's economic transformation.",
  "Ghana's position: an entry point to the African Continental Free Trade Area, focused on value-added manufacturing.",
  "Priority sectors: agro-processing, healthcare and pharmaceuticals, mining and energy, fintech and AI.",
  "A simpler investment law: Ghana's new investment law removes minimum capital requirements for most foreign investors.",
  "The diaspora's role: the diaspora is Ghana's 17th region, with a role that goes well beyond remittances.",
];
const LINKS = [
  ["Watch the recap: the Ambassador's remarks, photos and the full run of show", "https://r17gh.com/events/roundtables/boston"],
  ["Join Region 17: membership is free", "https://r17gh.com"],
  ["Upcoming events: see what's next and RSVP", "https://r17gh.com/calendar"],
  ["Press: coverage of our roundtables", "https://r17gh.com/press"],
] as const;

function BostonThankYou() {
  return <Html lang="en"><Head /><Preview>Highlights from the roundtable and how to stay involved.</Preview>
    <Body style={s.body}><Container style={s.container}>
      <Heading>Region 17 Ghana</Heading>
      <Img src="https://r17gh.com/__l5e/assets-v1/602abf6b-dc02-4fd7-b07c-4bf759132b5b/boston-12-640.jpg" width="552" height="414" alt="A speaker at the podium between Ghana flags, overlooking Boston Harbor, at the Boston-Ghana Investment Roundtable" style={{ width: "100%", height: "auto" }} />
      <Text>Thank you for joining the Boston-Ghana Investment Roundtable on 3 December, whether you were in the room or watching online.</Text>
      <Text>We were honoured to host the morning with the Embassy of Ghana in the U.S., the Greater Boston Chamber of Commerce, MBR, the Massachusetts Office of International Trade and Investment, and the Ghana Association of Greater Boston. Thank you also to H.E. Ambassador Victor Emmanuel Smith and the Ghana Investment Promotion Authority (GIPA) for sharing their time and insight.</Text>
      <Text>Ready to take the next step? Visit r17gh.com/invest to register your interest in investing in Ghana and send your questions to the relevant Ghanaian departments. We will route each one to the right team.</Text>
      <Button href="https://r17gh.com/invest" style={s.button}>Register your interest to invest in Ghana</Button>
      <Heading as="h2">What we heard</Heading>
      {HEARD.map((h) => <Text key={h}>{h}</Text>)}
      <Heading as="h2">Hear from the Ambassador</Heading>
      <Link href="https://r17gh.com/events/roundtables/boston"><Img src="https://r17gh.com/__l5e/assets-v1/452bf374-643a-41d1-a0ad-dab4e6387d62/boston-ambassador-1.jpg" width="240" height="430" alt="H.E. Ambassador Victor Emmanuel Smith speaking in Boston. Watch the video." /></Link>
      <Text><Link href="https://r17gh.com/events/roundtables/boston">Watch H.E. Ambassador Victor Emmanuel Smith on Region 17 and Ghana's economic transformation</Link></Text>
      <Heading as="h2">Stay engaged with us</Heading>
      {LINKS.map(([label, href]) => <Text key={href}>{label}<br /><Link href={href}>{href}</Link></Text>)}
      <Text>To connect with the Embassy about next steps, reach out to Rosca or the Ghana Association of Greater Boston.</Text>
      <Text>Thank you again for being part of this.</Text>
      <Text>With thanks,<br />The Region 17 Ghana team</Text>
      <Text>Region 17 Ghana is a US 501(c)(3) nonprofit and an initiative of the Embassy of Ghana to the United States.</Text>
    </Container></Body></Html>;
}
export const template = {
  component: BostonThankYou,
  subject: "Thank you for joining us in Boston",
  displayName: "Boston roundtable thank you",
  previewData: {},
} satisfies TemplateEntry;
