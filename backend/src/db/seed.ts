import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { config } from "../config.js";
import { connectDb } from "./client.js";
import {
  Capability,
  ContactMessage,
  Experience,
  Leadership,
  Navigation,
  Project,
  ProofPoint,
  SiteSettings,
  User,
} from "./models.js";

/**
 * Bootstrap / restore real portfolio content when collections are empty.
 * Never wipes existing admin-managed data. No WhatsApp API tokens involved.
 */
async function seed() {
  await connectDb();

  await ContactMessage.deleteMany({
    email: { $in: ["test@example.com"] },
  });

  const userCount = await User.countDocuments();
  if (config.adminEmail && config.adminPassword) {
    const existingAdmin = await User.findOne({
      email: config.adminEmail,
    }).lean();
    if (!existingAdmin) {
      const passwordHash = bcrypt.hashSync(config.adminPassword, 12);
      await User.create({
        _id: uuid(),
        email: config.adminEmail,
        passwordHash,
        role: "admin",
      });
      console.log(`Created admin: ${config.adminEmail}`);
    } else {
      console.log(`Admin already exists: ${config.adminEmail}`);
    }
  } else if (userCount === 0) {
    console.log(
      "No ADMIN_EMAIL/ADMIN_PASSWORD set — create the first admin via /admin/register"
    );
  } else {
    console.log(`Admin users present: ${userCount}`);
  }

  const settingsCount = await SiteSettings.countDocuments();
  if (settingsCount === 0) {
    await SiteSettings.create({
      _id: "settings-1",
      siteName: "Debbie Akomolafe",
      professionalTitle:
        "Content Strategist & Creative Communications Professional",
      location: "Lagos, Nigeria",
      heroHeadline:
        "I turn creative ideas into content that drives attention and action.",
      heroSupporting:
        "I work across content strategy, social media, creative direction and brand communications, from the first idea to the final execution.",
      primaryCtaLabel: "View selected work",
      secondaryCtaLabel: "Let's talk",
      tertiaryCtaLabel: "Watch me in action",
      closingCtaHeadline: "Have a project, role or event in mind? Let's talk.",
      closingCtaBody:
        "Tell me what you're building and I'll tell you exactly how I'd get people paying attention to it.",
      email: "debbieakomolafe15@gmail.com",
      phonePrimary: "09070595357",
      phoneSecondary: "07049144659",
      whatsapp: "09070595357",
      socialHandle: "@debbieejayy",
      socialUrl: "https://instagram.com/debbieejayy",
      portraitUrl: null,
      cvUrl: null,
      aboutBio:
        "I'm Debbie Akomolafe — a content strategist and creative communications professional based in Lagos. I combine strategy, creative direction and audience insight to help brands earn attention and convert it into action. My B.Sc. Economics from the University of Lagos shaped how I read performance signals and commercial outcomes, not just aesthetics. I'm open to roles and projects across content strategy, social media, brand communications, creative leadership and on-camera hosting.",
      educationLine:
        "B.Sc. Economics, University of Lagos — I studied the numbers before I learned to sell with them, which is why my campaigns are built on logic, not just vibes.",
      seoTitle:
        "Debbie Akomolafe | Content Strategist & Creative Communications Professional, Lagos",
      seoDescription:
        "Portfolio of Debbie Akomolafe — content strategy, social media, creative direction and brand communications. Evidence-led work from Lagos, Nigeria.",
      ogImageUrl: null,
    });
    console.log("Created site settings");
  }

  const navCount = await Navigation.countDocuments();
  if (navCount === 0) {
    await Navigation.insertMany(
      [
        ["Work", "/work"],
        ["Experience", "/experience"],
        ["About", "/about"],
        ["Contact", "/contact"],
      ].map(([label, href], i) => ({
        _id: uuid(),
        label,
        href,
        sortOrder: i,
        status: "published",
      }))
    );
    console.log("Created navigation");
  }

  const contentEmpty =
    (await Project.countDocuments()) === 0 &&
    (await ProofPoint.countDocuments()) === 0 &&
    (await Experience.countDocuments()) === 0 &&
    (await Leadership.countDocuments()) === 0 &&
    (await Capability.countDocuments()) === 0;

  if (!contentEmpty) {
    console.log("Portfolio content already present — left unchanged.");
    console.log("Bootstrap complete.");
    process.exit(0);
  }

  console.log("Restoring portfolio content into empty collections…");

  const proof = [
    {
      metric: "₦1 billion",
      label: "Keble sales target",
      context:
        "The sales target Keble hit in December 2025. Debbie was a major pioneer behind the marketing push that supported this milestone — a team outcome, not a sole individual claim.",
    },
    {
      metric: "5.1K / 395",
      label: "Views & interactions",
      context:
        "Roverbs24's 5% Salah Offer pulled 5.1K views and 395 interactions in one month across Instagram and TikTok.",
    },
    {
      metric: "2 teams",
      label: "Leadership roles",
      context:
        "Led as PR Team Head at SOSSA UNILAG and at the front of the creative team at Mobile Academy — building strategy and the people who execute it.",
    },
  ];

  await ProofPoint.insertMany(
    proof.map((p, i) => ({
      _id: uuid(),
      ...p,
      sortOrder: i,
      status: "published",
    }))
  );

  const projects = [
    {
      slug: "keble-marketing-push",
      title: "Keble",
      subtitle: "Marketing campaigns supporting a major sales milestone",
      category: "Brand & Content",
      organization: "Keble",
      role: "Marketing Associate Intern & Content Creator",
      dates: "Oct 2025 – Jan 2026",
      summary:
        "Made videos that sounded like the brand and ran publicity campaigns that pulled people in. A major pioneer behind Keble's ₦1 billion sales target, hit in December 2025.",
      context:
        "Keble needed marketing and content that felt native to the brand while supporting ambitious commercial goals.",
      contribution:
        "Created brand-true video content and publicity campaigns; contributed as a major pioneer in the marketing push around the December 2025 sales milestone.",
      strategy:
        "Prioritise distinctive brand voice over template content; align creative execution with campaign moments such as Win a Land and the 5k Monthly Consistency Challenge.",
      execution:
        "Video content production, campaign publicity, consistency-challenge messaging and social storytelling.",
      outcome:
        "Keble reached its ₦1 billion sales target in December 2025. Debbie's contribution is accurately described as a major pioneer behind the marketing push — not sole ownership of the figure.",
      reflection:
        "Commercial milestones need clear attribution language so impressive numbers stay credible.",
      featured: true,
      sortOrder: 0,
    },
    {
      slug: "roverbs24-5-percent-salah-campaign",
      title: "Roverbs24 — 5% Salah Offer",
      subtitle: "Turning scrollers into apartment enquiries",
      category: "Social & Campaign",
      organization: "Roverbs24",
      role: "Social Media Strategist & Manager",
      dates: "May 2025 – Aug 2025",
      summary:
        "Owned content strategy, creation and copy for a real-estate brand selling a feeling as much as a property. The 5% Salah Offer ran on Instagram and TikTok.",
      context:
        "Roverbs24 needed social content that converted attention into interest in premium apartments.",
      contribution:
        "Owned content strategy, creation and copy across platforms for the campaign period.",
      strategy:
        "Position the offer around desire and urgency while keeping the property storytelling premium and human.",
      execution:
        "Campaign ideation, Instagram and TikTok content, captions and publishing rhythm for the Salah Offer.",
      outcome:
        "5.1K views and 395 interactions in one month across Instagram and TikTok.",
      reflection: null,
      featured: true,
      sortOrder: 1,
    },
    {
      slug: "mobile-academy-brand-growth",
      title: "Mobile Academy",
      subtitle: "Leading creatives for an education startup",
      category: "Leadership & Social",
      organization: "Mobile Academy",
      role: "Social Media Manager & Content Strategist",
      dates: "Dec 2024 – Jan 2026",
      summary:
        "Led a team of creatives from first idea to final post, building brand awareness for an educational startup that needed to be taken seriously fast.",
      context:
        "An education startup needed credible brand presence and consistent content execution.",
      contribution:
        "Led creative team leadership, content ideation and brand-growth initiatives end to end.",
      strategy:
        "Build seriousness through consistent voice, clear educational value and coordinated team delivery.",
      execution:
        "Team leadership, content ideation, publishing coordination and brand growth activities.",
      outcome:
        "Established a more visible, coherent social presence for the academy through team-led delivery.",
      reflection: null,
      featured: true,
      sortOrder: 2,
    },
    {
      slug: "fanbants-afcon-2024",
      title: "Fanbants — AFCON 2024",
      subtitle: "Sports content for fans who reject boring",
      category: "Sports Content",
      organization: "Fanbants",
      role: "Content Creator & Strategist (Contract)",
      dates: "Jan 2024 – Feb 2024",
      summary:
        "Designed and ran AFCON 2024 content campaigns for a fanbase that doesn't tolerate boring content — and didn't get any.",
      context:
        "Fanbants needed high-energy AFCON content that matched fan intensity.",
      contribution:
        "Designed and ran AFCON 2024 content campaigns as Content Creator & Strategist.",
      strategy:
        "Lean into sports-native formats and fan culture rather than generic brand posts.",
      execution:
        "Campaign design, content creation and engagement-led sports storytelling.",
      outcome: "Delivered AFCON campaign content tailored for sports engagement.",
      reflection: null,
      featured: true,
      sortOrder: 3,
    },
    {
      slug: "sossa-nesa-publicity",
      title: "SOSSA & NESA Sports Festival",
      subtitle: "Publicity strategy under pressure",
      category: "Leadership & PR",
      organization: "SOSSA UNILAG / NESA",
      role: "PR Team Head · Head of Content & Publicity",
      dates: "2023 – 2025",
      summary:
        "Directed publicity and student engagement strategy for SOSSA, and led creative publicity for NESA Sports Festival.",
      context:
        "Student organisations needed visibility, coordination and event communications that actually moved people.",
      contribution:
        "As PR Team Head at SOSSA and Head of Content & Publicity for NESA, owned strategy and team execution for publicity.",
      strategy:
        "Treat student publicity like a real campaign — clear message, deadlines and ownership.",
      execution:
        "Campaign direction, content leadership, faculty-wide communications and festival publicity.",
      outcome:
        "Increased association visibility at SOSSA; led festival publicity where attendance was strong (publish only verified figures when available).",
      reflection: null,
      featured: true,
      sortOrder: 4,
    },
  ];

  await Project.insertMany(
    projects.map((p) => ({
      _id: uuid(),
      ...p,
      status: "published",
      media: [],
    }))
  );

  const experience = [
    {
      organization: "Keble",
      title: "Marketing Associate Intern & Content Creator",
      employmentType: "Internship",
      startDate: "2025-10",
      endDate: "2026-01",
      summary:
        "Made videos that sounded like the brand and ran publicity campaigns that pulled people in rather than past them.",
      highlights: "Win a Land · 5k Monthly Consistency Challenge · Video content",
    },
    {
      organization: "Mobile Academy",
      title: "Social Media Manager & Content Strategist",
      employmentType: "Full-time",
      startDate: "2024-12",
      endDate: "2026-01",
      summary:
        "Led a team of creatives from first idea to final post, building brand awareness for an educational startup.",
      highlights: "Team leadership · Content ideation · Brand growth",
    },
    {
      organization: "Roverbs24",
      title: "Social Media Strategist & Manager",
      employmentType: "Contract",
      startDate: "2025-05",
      endDate: "2025-08",
      summary:
        "Owned content strategy, creation and copy for a real-estate brand selling a feeling as much as a property.",
      highlights: "5% Salah Offer · Instagram · TikTok",
    },
    {
      organization: "Dimplat Tech",
      title: "Creative Content Writer",
      employmentType: "Full-time",
      startDate: "2024-08",
      endDate: "2025-04",
      summary:
        "Wrote tech content built for people who actually read it, lifting brand visibility and authority in a crowded space.",
      highlights: "Tech writing · Brand authority",
    },
    {
      organization: "Fanbants",
      title: "Content Creator & Strategist",
      employmentType: "Contract",
      startDate: "2024-01",
      endDate: "2024-02",
      summary:
        "Designed and ran AFCON 2024 content campaigns for a fanbase that doesn't tolerate boring content.",
      highlights: "AFCON 2024 · Sports engagement",
    },
    {
      organization: "Rhiike",
      title: "Content Creator & Social Media Manager",
      employmentType: "Contract",
      startDate: "2023-10",
      endDate: "2024-01",
      summary:
        "Managed social platforms and built digital content that put the brand's presence on the map.",
      highlights: "Social media management · Digital content",
    },
  ];

  await Experience.insertMany(
    experience.map((e, i) => ({
      _id: uuid(),
      ...e,
      sortOrder: i,
      status: "published",
    }))
  );

  const leadership = [
    {
      organization: "Social Sciences Students' Association (SOSSA), UNILAG",
      title: "PR Team Head",
      startDate: "2024-10",
      endDate: "2025-08",
      summary:
        "Directed publicity campaigns and student engagement strategy for the association, leaving it more visible than before.",
    },
    {
      organization: "Social Sciences Students' Association (SOSSA), UNILAG",
      title: "Content & Media Team Member",
      startDate: "2023-10",
      endDate: "2024-08",
      summary:
        "Shaped and delivered content for faculty-wide campaigns before stepping up to lead.",
    },
    {
      organization: "NESA Sports Festival",
      title: "Head of Content & Publicity",
      startDate: "2023-12",
      endDate: "2023-12",
      summary:
        "Led the creative team behind the festival's publicity under real delivery pressure.",
    },
  ];

  await Leadership.insertMany(
    leadership.map((l, i) => ({
      _id: uuid(),
      ...l,
      sortOrder: i,
      status: "published",
    }))
  );

  const capabilities = [
    {
      groupName: "Strategy",
      title: "Content strategy",
      description:
        "Every post answers to a plan. Nothing goes out because it felt right.",
    },
    {
      groupName: "Strategy",
      title: "Social media strategy",
      description:
        "I read a platform before I post on it: what works, what's tired, what's next.",
    },
    {
      groupName: "Strategy",
      title: "Brand positioning",
      description:
        "Make sure a brand sounds like itself in every room it walks into.",
    },
    {
      groupName: "Creative",
      title: "Creative direction",
      description:
        "The look, the tone and the idea underneath — held together on purpose.",
    },
    {
      groupName: "Creative",
      title: "Content writing",
      description: "Copy that earns the full read, not just the first line.",
    },
    {
      groupName: "Creative",
      title: "Storytelling",
      description:
        "Campaign ideas and short-form concepts built for attention and clarity.",
    },
    {
      groupName: "Execution & growth",
      title: "Social media management",
      description:
        "Publishing, community engagement and campaign execution with reporting.",
    },
    {
      groupName: "Execution & growth",
      title: "Performance reporting",
      description:
        "Use audience and performance signals to improve what comes next.",
    },
    {
      groupName: "Communications",
      title: "Brand communications & publicity",
      description:
        "Public-facing messaging that moves people, not just fills a feed.",
    },
    {
      groupName: "Communications",
      title: "Public speaking & hosting",
      description:
        "Comfortable with a mic, a camera, or a room that's watching closely.",
    },
  ];

  await Capability.insertMany(
    capabilities.map((c, i) => ({
      _id: uuid(),
      ...c,
      sortOrder: i,
      status: "published",
    }))
  );



  console.log("Portfolio content restored.");
  console.log("Bootstrap complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
