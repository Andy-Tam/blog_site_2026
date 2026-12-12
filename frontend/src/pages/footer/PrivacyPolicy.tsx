import { Box, Container, Paper, Typography, Button } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { locale } from "../../config/locale";

export default function PrivacyPolicy() {
  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, sm: 5 } }}>
      <Paper elevation={0} variant="outlined" sx={{ p: { xs: 3, sm: 4 }, borderRadius: 3 }}>
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          {locale.footer.privacy}
        </Typography>
        <Box
          sx={{
            lineHeight: 1.8,
            mb: 3,
            color: "text.secondary",
            "& h2": { color: "text.primary", fontSize: "1.25rem", mt: 4, mb: 1.5 },
            "& p": { my: 1.5 },
            "& ul": { pl: 3 },
          }}
        >
          <p>最後更新：2026 年 12 月 10 日</p>
          <p>
            ANTRATA（「本站」）尊重你的私隱，並致力保護你的個人資料。本隱私權政策說明當你瀏覽本站時，
            我們會收集哪些資料、如何使用、披露及保障這些資料。
          </p>

          <h2>1. Information We Collect</h2>
          <p>We may collect the following types of information:</p>
          <ul>
            <li>
              <strong>Account Information:</strong> username and display name
              you provide when you register an account, so we can identify you
              as the author of your articles.
            </li>
            <li>
              <strong>Content You Provide:</strong> article titles, content,
              categories and tags you create or edit on this site.
            </li>
            <li>
              <strong>Usage &amp; Device Data:</strong> IP address, browser
              type, operating system, pages visited, and time spent on our site,
              collected automatically via cookies and analytics tools.
            </li>
          </ul>
          <p>
            We do not collect payment information: this site does not sell
            products or process payments.
          </p>

          <h2>2. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>Provide, operate, and maintain our services.</li>
            <li>Display your articles and attribute them to your account.</li>
            <li>Improve website performance and user experience.</li>
            <li>Communicate updates and customer support where needed.</li>
            <li>Detect and prevent fraud or security issues.</li>
          </ul>

          <h2>3. Cookies and Tracking Technologies</h2>
          <p>
            We use cookies and similar tracking technologies to track activity
            on our service and hold certain information, including keeping you
            signed in. Your login token is stored in your browser&apos;s local
            storage. You can instruct your browser to refuse all cookies or
            indicate when a cookie is being sent, although doing so may prevent
            you from signing in.
          </p>

          <h2>4. Sharing Your Information</h2>
          <p>
            We do not sell your personal information. We may share your data
            with:
          </p>
          <ul>
            <li>
              <strong>Service Providers:</strong> third-party vendors (such as
              hosting providers and analytics tools) that help us run this site
              and agree to keep your data secure.
            </li>
            <li>
              <strong>Legal Requirements:</strong> authorities when required by
              law or to protect our legal rights and user safety.
            </li>
          </ul>
          <p>
            Articles you publish as public are visible to anyone who visits
            this site, together with your display name.
          </p>

          <h2>5. Data Retention and Security</h2>
          <p>
            We retain your personal data only as long as necessary to fulfill
            the purposes outlined in this policy. Account data is kept while
            your account exists; articles you delete are soft-deleted and no
            longer shown publicly. We use reasonable administrative, technical,
            and physical security measures to protect your information, though
            no online transmission is 100% secure.
          </p>

          <h2>6. Your Privacy Rights</h2>
          <p>
            Depending on your location (such as under GDPR or other applicable
            privacy laws), you may have the right to:
          </p>
          <ul>
            <li>
              Access, update, or delete the personal information we hold about
              you.
            </li>
            <li>
              Withdraw consent or opt out of communications at any time.
            </li>
            <li>Request a copy of your data in a portable format.</li>
          </ul>
          <p>To exercise these rights, contact us using the details on the Contact page.</p>

          <h2>7. Children&apos;s Privacy</h2>
          <p>
            Our services are not intended for individuals under the age of 13,
            and we do not knowingly collect personal data from children. If you
            believe a child has provided us with personal data, please contact
            us so we can remove it.
          </p>

          <h2>8. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Any changes
            will be posted on this page, and the &quot;last updated&quot; date
            above will be revised.
          </p>
        </Box>
        <Button variant="outlined" component={RouterLink} to="/">
          {locale.nav.backHome}
        </Button>
      </Paper>
    </Container>
  );
}
