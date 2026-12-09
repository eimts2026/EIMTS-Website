import Link from "../../components/ui/Link";
import { PageHero } from "../../components/ui/PageHero";

const faqs = [
  ["What does Emerald Isle Manpower do?", "Emerald Isle Manpower & Travel Services is a Sri Lankan recruitment agency connecting job seekers with overseas employers. Its services include candidate screening, recruitment coordination, documentation and travel guidance. Employers can discuss staffing requirements with the recruitment team."],
  ["Which industries does Emerald Isle recruit for?", "Emerald Isle supports recruitment across hospitality, healthcare, construction, engineering, transport, logistics, retail, manufacturing and agriculture. Current vacancies depend on the employer and destination. Check the published job listings for the roles currently accepting applications."],
  ["How can I verify a recruitment agency in Sri Lanka?", "Use the Sri Lanka Bureau of Foreign Employment (SLBFE) licensed-agency directory to check the agency name, licence number and current status before proceeding. Emerald Isle lists its recruitment licence details on its About page. Confirm the relevant branch against the official directory."],
  ["Where can I find job requirements, salary and application deadlines?", "Open an individual vacancy on the Foreign Job Vacancies page. Each listing provides the available role details, requirements and application information. If a salary, deadline or employment condition is missing, contact the recruitment team before making a decision."],
  ["Does applying guarantee an overseas job?", "An application allows the recruitment team to review your details and CV. Selection depends on the vacancy requirements and the employer's recruitment process. Ask the team about the steps and documents required for the specific role."],
  ["How can an employer request staff from Emerald Isle?", "Use the employer inquiry option on the Contact page to describe the roles, number of staff, work location and target dates. The employer solutions team can then discuss candidate screening, recruitment coordination and documentation requirements."],
  ["How do I log in to my jobseeker account?", "Open the candidate login page and enter the email address and password used during registration."],
  ["How do I reset a forgotten password?", "Use the password recovery option on the candidate login page. Follow the instructions sent to your registered email address."],
  ["How can I change my email address or phone number?", "Sign in to your profile and update your contact details. Contact our support team if you no longer have access to your registered email."],
  ["How do I upload a new CV?", "Sign in, open your profile and replace the existing CV with an up-to-date PDF or Word document."],
  ["How can I make my profile 100% complete?", "Complete every required personal, education and work-experience field, then add a current CV and contact details."],
  ["How do I apply for foreign jobs?", "Browse Foreign Job Vacancies, register or sign in, complete your profile and follow the application instructions for the selected role."],
];

const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };

export default function FaqPage() {
  return <main id="main">
    <PageHero eyebrow="Candidate support" title="Emerald Isle Manpower FAQ" description="Answers about overseas recruitment, agency verification, employer inquiries and candidate accounts." />
    <section className="content-section alt"><div className="container"><div className="section-copy center"><p className="section-kicker">Frequently asked questions</p><h2>Get the <span className="heading-accent">help you need</span></h2></div><p>Emerald Isle supports job seekers applying for overseas roles and employers recruiting staff from Sri Lanka. Start with the guidance below, then check the details for your vacancy or contact our team.</p><p><Link href="/foreign-job-vacancies/">Browse current vacancies</Link>{" · "}<Link href="/about-us-emerald-isle-manpower/#credentials-title">View our licence details</Link>{" · "}<a href="https://applications.slbfe.lk/feb/la/la_main.asp" target="_blank" rel="noreferrer">Verify an agency with SLBFE</a></p><div className="faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div></section>
    <section className="cta-band"><div className="container cta-band-inner"><div><h2>Still need help?</h2><p>Our team can guide you through the next step.</p></div><div><Link className="primary-button inverse-button" href="/contact/">Contact support</Link></div></div></section>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
  </main>;
}
