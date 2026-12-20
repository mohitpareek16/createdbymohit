import Nav from '../components/Nav'
import Footer from '../components/Footer'
import SEO from '../components/SEO'
import { ANALYTICS, EMAIL, LEADS_ENDPOINT } from '../data/studio'

const UPDATED = '9 December 2026'

function Legal({ title, description, path, children }: { title: string; description: string; path: string; children: React.ReactNode }) {
  return (
    <main>
      <SEO title={`${title} | CreatedByMohit`} description={description} canonical={path} />
      <Nav />
      <article className="legal">
        <div className="cw legal__in">
          <h1>{title}</h1>
          <p className="legal__date">Last updated {UPDATED}</p>
          {children}
        </div>
      </article>
      <Footer />
    </main>
  )
}

export function PrivacyPage() {
  return (
    <Legal title="Privacy policy" description="What CreatedByMohit collects when you use this website, why, who sees it, and how to ask us to delete it." path="/privacy">
      <p>This page explains, in plain English, what information we collect when you use createdbymohit.com, what we do with it, and your choices. “We” means CreatedByMohit, led by Mohit Pareek. You can reach us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>

      <h2>What we collect</h2>
      <ul>
        <li><b>What you tell us.</b> If you use the contact conversation, the quote request or the booking page, we receive what you type: your name, your WhatsApp number or email, a description of your problem, your type of business, and a budget range.</li>
        <li><b>Calculator inputs.</b> The revenue calculator runs in your browser. The numbers you enter stay on your device unless you choose to send them to us on WhatsApp.</li>
        <li><b>Basic visit data.</b> We use website analytics to learn which pages are used and which buttons are pressed. This includes the page address, approximate location (country or city), device and browser type, and where you came from. It is not used to identify you personally.</li>
        <li><b>Messages and calls.</b> If you message us on WhatsApp, email us or book a call, we keep that conversation so we can reply and do the work.</li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To reply to you, understand your problem and prepare a proposal.</li>
        <li>To book and run calls.</li>
        <li>To improve this website, for example by seeing which pages are confusing.</li>
        <li>We do not sell your information, and we do not send marketing messages unless you ask for them.</li>
      </ul>

      <h2>Who else handles it</h2>
      <p>We use trusted services to run the site and our work. They process data on our behalf:</p>
      <ul>
        <li><b>Vercel</b> hosts this website and provides cookie-free visit statistics.</li>
        <li><b>WhatsApp (Meta)</b> and your email provider, when you choose to message us.</li>
        <li><b>Google</b>, for our booking calendar{LEADS_ENDPOINT ? ' and for a private spreadsheet where we save contact answers' : ''}.</li>
        {ANALYTICS.ga4 && <li><b>Google Analytics</b>, which uses cookies to measure visits. IP addresses are shortened before they are stored.</li>}
        {ANALYTICS.metaPixel && <li><b>Meta Pixel</b>, which tells Meta (Facebook and Instagram) that you visited our course page, so we can measure and show our ads.</li>}
        {ANALYTICS.metaPixel && <li><b>Meta Pixel</b>, which tells Meta when someone who came from our ads views a page or starts a purchase, so we can measure and improve those ads.</li>}
        {ANALYTICS.clarity && <li><b>Microsoft Clarity</b>, which records how pages are used (clicks and scrolling, with text input hidden) to help us find confusing parts.</li>}
        <li><b>Bing Webmaster Tools</b>, which tells us how the site appears in Bing search. It does not receive visitor data from you.</li>
      </ul>

      <h2>Cookies</h2>
      <p>The site itself stores a few small items on your device so it can remember them: your light or dark theme, that you have already seen the opening screen, and where you first came from (for example a search engine or a link we shared), so we can tell which of our efforts bring visitors. {ANALYTICS.ga4 || ANALYTICS.clarity || ANALYTICS.metaPixel ? 'Our analytics tools listed above may also set cookies.' : 'Our visit statistics do not use cookies.'} You can clear these in your browser at any time.</p>

      <h2>How long we keep it</h2>
      <p>Enquiries are kept for as long as they are useful for the work or for following up, usually up to two years, then deleted. Client project records are kept for as long as the work and any legal or accounting need requires.</p>

      <h2>Your choices</h2>
      <p>You can ask us to show you what we hold about you, correct it or delete it. Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> and we will respond within a reasonable time. You can also stop messages from us at any time by saying so. If you are in India, you have the rights set out in the Digital Personal Data Protection Act, 2023.</p>

      <h2>Children</h2>
      <p>This website is for businesses. It is not meant for people under 18, and we do not knowingly collect their information.</p>

      <h2>Changes</h2>
      <p>If we change this policy we will update the date at the top. If a change affects how we use your information in a significant way, we will make that clear on the site.</p>
    </Legal>
  )
}

export function TermsPage() {
  return (
    <Legal title="Terms of use" description="The ground rules for using the CreatedByMohit website and how our project work is agreed." path="/terms">
      <p>These terms cover your use of createdbymohit.com. Project work is agreed separately, in writing, as described below. By using this website you accept these terms.</p>

      <h2>This website</h2>
      <ul>
        <li>The content is for general information. It is not legal, financial or tax advice.</li>
        <li>The revenue calculator and quote card give <b>rough estimates built from the numbers you enter or choose</b>. They are not a promise of results, savings or a final price.</li>
        <li>Project examples, ranges of price and timing are guides. The price and date for your project are the ones in your written proposal.</li>
        <li>You may not misuse the site, try to break it, or copy it in a way that suggests it is yours.</li>
      </ul>

      <h2>How project work is agreed</h2>
      <ul>
        <li>Work starts only after you accept a written proposal that states what we will do, the price, the timeline and how payment works.</li>
        <li>Nothing is built, and nothing is charged, before you say yes.</li>
        <li>Changes to the agreed scope are agreed in writing first, and may change the price or the timeline.</li>
      </ul>

      <h2>Ownership</h2>
      <p>Once the agreed payment for a project has been made, the code, designs, accounts and data we create for you are yours, unless the proposal says otherwise. We may show the finished project, without any private data, in our portfolio unless you ask us not to. Third-party tools and libraries remain under their own licences.</p>

      <h2>Our work and results</h2>
      <p>We do our work carefully and test it before delivery. We cannot promise business results such as sales, search rankings or the behaviour of third-party platforms, because these depend on many factors outside our control.</p>

      <h2>Links to other sites</h2>
      <p>This website links to sites made by us for clients and to other third parties. We are not responsible for their content, availability or privacy practices. Some projects shown here may no longer be live.</p>

      <h2>Liability</h2>
      <p>To the extent the law allows, we are not liable for indirect or consequential loss arising from use of this website. Our responsibility for project work is limited as set out in the written proposal.</p>

      <h2>Privacy</h2>
      <p>How we handle your information is explained in our <a href="/privacy">privacy policy</a>.</p>

      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India. Any dispute is subject to the courts of the place where CreatedByMohit is based.</p>

      <h2>Contact</h2>
      <p>Questions about these terms: <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
    </Legal>
  )
}
