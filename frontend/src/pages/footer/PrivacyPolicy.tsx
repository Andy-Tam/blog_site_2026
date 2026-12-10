import { Container, Paper, Typography, Button } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { locale } from "../../config/locale";

export default function PrivacyPolicy() {
  return (
    <Container maxWidth="md" sx={{ py: 5 }}>
      <Paper elevation={0} variant="outlined" sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: "bold", mb: 3 }}>
          {locale.footer.privacy}
        </Typography>
        <Typography
          variant="body1"
          sx={{ lineHeight: 1.8, mb: 3, color: "text.secondary" }}
        >
          <p>
            We respects your privacy and is committed to protecting your personal
            data. This Privacy Policy explains how we collect, use, disclose,
            and safeguard your information when you visit our website.
          </p>

          <h2>1. Information We Collect</h2>
          <p>We may collect the following types of information:</p>
          <ul>
            {/* <li>
              <strong>Personal Information:</strong> Name, email address, phone
              number, billing/shipping address, and payment details when you
              register, make a purchase, or contact us.
            </li> */}
            <li>
              <strong>Usage &amp; Device Data:</strong> IP address, browser
              type, operating system, pages visited, and time spent on our site,
              collected automatically via cookies and analytics tools.
            </li>
          </ul>

          <h2>2. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            {/* <li>Provide, operate, and maintain our services.</li> */}
            {/* <li>Process transactions and send order confirmations.</li> */}
            <li>Improve website performance and user experience.</li>
            {/* <li>
              Communicate updates, customer support, and promotional offers
              (where you have opted in).
            </li> */}
            {/* <li>Detect and prevent fraud or security issues.</li> */}
          </ul>

          <h2>3. Cookies and Tracking Technologies</h2>
          <p>
            We use cookies and similar tracking technologies to track activity
            on our service and hold certain information. You can instruct your
            browser to refuse all cookies or indicate when a cookie is being
            sent.
          </p>

          <h2>4. Sharing Your Information</h2>
          <p>
            We do not sell your personal information. We may share your data
            with:
          </p>
          <ul>
            <li>
              <strong>Service Providers:</strong> Third-party vendors (such as
              payment processors, hosting providers, and analytics tools) that
              help us run our business and agree to keep your data secure.
            </li>
            <li>
              <strong>Legal Requirements:</strong> Authorities when required by
              law or to protect our legal rights and user safety.
            </li>
          </ul>

          <h2>5. Data Retention and Security</h2>
          <p>
            We retain your personal data only as long as necessary to fulfill
            the purposes outlined in this policy. We use reasonable
            administrative, technical, and physical security measures to protect
            your information, though no online transmission is 100% secure.
          </p>

          {/* <h2>6. Your Privacy Rights</h2>
          <p>
            Depending on your location (such as under GDPR, CCPA, or KVKK), you
            may have the right to:
          </p>
          <ul>
            <li>
              Access, update, or delete the personal information we hold about
              you.
            </li>
            <li>
              Withdraw consent or opt out of marketing communications at any
              time.
            </li>
            <li>Request a copy of your data in a portable format.</li>
          </ul>
          <p>To exercise these rights, contact us using the details below.</p> */}

          {/* <h2>7. Children's Privacy</h2>
          <p>
            Our services are not intended for individuals under the age of
            [13/16/18], and we do not knowingly collect personal data from
            children.
          </p> */}

          <h2>6. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Any changes
            will be posted on this page.
          </p>
        </Typography>
        <Button variant="outlined" component={RouterLink} to="/">
          {locale.nav.backHome}
        </Button>
      </Paper>
    </Container>
  );
}
