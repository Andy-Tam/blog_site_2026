import { Box, Button } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";
import { locale } from "../../config/locale";
import PageLayout from "../../components/PageLayout";

export default function PrivacyPolicy() {
  return (
    <PageLayout
      title={locale.footer.privacy}
      subtitle="ANTRATA（「本站」）是一個個人部落格。本頁說明當你瀏覽本站或使用帳戶功能時，本站會收集哪些資料、如何使用，以及你可以如何處理自己的資料。"
      paper
    >
      <Box
        sx={{
          lineHeight: 1.8,
          mb: 3,
          color: "text.secondary",
          "& h2": { color: "text.primary", fontSize: "1.25rem", mt: 4, mb: 1.5 },
          "& p": { my: 1.5 },
          "& ul": { pl: 3 },
          "& a": { color: "primary.main" },
        }}
        >
        <p>最後更新：2026 年 12 月 15 日</p>
        <h2>1. 我們收集的資料</h2>
        <ul>
          <li>
            <strong>帳戶資料：</strong>註冊時提供的用戶名稱（username）與顯示名稱（display
            name）。密碼只會以雜湊（hash）形式儲存，本站不會儲存你的明文密碼。本站帳戶不要求提供電郵地址。
          </li>
          <li>
            <strong>你發表的內容：</strong>文章的標題、內容、網址別名（slug）、分類、標籤、
            發布狀態與公開設定，以及建立和更新時間。
          </li>
          <li>
            <strong>聯絡資料：</strong>如果你以電郵聯絡我，我會收到你的電郵地址與信件內容，
            只會用於回覆你的查詢。
          </li>
          <li>
            <strong>伺服器紀錄：</strong>主機與後端服務在運作時可能會產生一般伺服器紀錄
            （例如請求時間、IP 位址與錯誤訊息），用於維護網站與排查問題。
          </li>
        </ul>
        <p>
          本站不售賣產品。讀者如透過下文所述的 Buy Me a Coffee
          小費功能支持本站，付款會由 Buy Me a Coffee 與 Stripe
          處理，本站不會收到或儲存你的信用卡等付款資料。
        </p>

        <h2>2. 資料的用途</h2>
        <ul>
          <li>提供帳戶登入、撰寫與管理文章等功能；</li>
          <li>在本站顯示文章，並標示作者的顯示名稱；</li>
          <li>提供按標題、分類與標籤搜尋文章的功能；</li>
          <li>維護網站安全、排查錯誤與改善使用體驗。</li>
        </ul>

        <h2>3. Cookies、流量分析與瀏覽器儲存（localStorage）</h2>
        <p>
          <strong>網站分析（Cloudflare Web Analytics）：</strong>
          本站使用 Cloudflare Web Analytics 了解整體流量與頁面表現，
          例如瀏覽量、熱門頁面、來源網站、國家／地區、裝置類型及載入速度。
          根據 Cloudflare 的說明，此服務不會使用 cookies 或 localStorage
          作分析用途，不會以 IP 位址或瀏覽器資訊追蹤個人，
          亦不會收集或使用訪客的個人資料作分析。
          我們看到的是彙總統計，無法由此識別個別訪客。
        </p>
        <p>
          本站頁面載入了 Buy Me a Coffee 的浮動小費按鈕（widget），
          該 script 由 cdnjs.buymeacoffee.com 提供。當你瀏覽本站時，
          你的瀏覽器會連接到 Buy Me a Coffee，對方可能會收到你的 IP
          位址與瀏覽器資料，並可能在其服務中設定自己的 cookies，
          相關處理受 Buy Me a Coffee 的私隱政策約束。這個 widget
          只用於提供小費功能，並非流量分析工具；你如使用該功能付款，
          付款資料會由 Buy Me a Coffee 與 Stripe 處理，本站不會收到你的信用卡資料。
        </p>
        <p>
          為了讓你保持登入狀態，本站會設定一個必要的登入 cookie（access_token），其特性如下：
        </p>
        <ul>
          <li>
            它設為 httpOnly，即本站的 JavaScript 無法直接讀取這個 cookie；
          </li>
          <li>SameSite 設為 Lax，以減少跨站請求被濫用的風險；</li>
          <li>
            在正式（production）環境會加上 Secure 屬性，只會經 HTTPS 傳送；
          </li>
          <li>
            它設有約一小時的到期時間（登入憑證本身亦會同時到期），
            到期後登入狀態會結束，你需要重新登入。
          </li>
        </ul>
        <p>
          登出時，本站會清除這個登入 cookie。如果你封鎖或刪除 cookies，
          你仍然可以瀏覽公開文章，但將無法保持登入狀態，
          也不能使用撰寫及管理文章等帳戶功能。
          你可以隨時在瀏覽器設定中查看或刪除本站的 cookies。
        </p>
        <p>
          本站目前不載入廣告追蹤工具，
          也不會使用上述登入 cookie 作廣告或跨站追蹤。
          日後如加入其他流量分析或非必要 cookies，本站會在啟用前或啟用時更新本政策，
          說明收集的資料與用途，並在需要時先取得你的同意。
        </p>
        <p>
          本站只會在你的瀏覽器 localStorage
          儲存你選擇的深色／淺色主題偏好，不再以 localStorage
          儲存登入憑證或帳戶資料。你可以隨時在瀏覽器設定中清除本站的網站資料。
        </p>

        <h2>4. 公開內容與資料分享</h2>
        <p>
          本站不會出售你的個人資料。已發布並設為公開的文章會出現在公開文章列表，
          任何訪客都可以閱讀，並會顯示作者的顯示名稱；請不要在文章中寫入你不希望公開的資料。
          草稿與未設為公開的文章只會向作者本人顯示，其他訪客無法透過文章連結閱讀。
        </p>
        <p>
          本站運作所需的服務供應商（例如網站主機與資料庫服務，以及如有啟用的錯誤／效能監測服務）
          可能會在提供服務的過程中處理上述資料。如法律要求，或為保障本站與用戶的安全，
          本站亦可能需要向有關當局披露資料。
        </p>

        <h2>5. 資料保留與刪除</h2>
        <p>
          帳戶資料會在帳戶存在期間保留。你可以隨時編輯自己的文章；刪除文章後，
          文章會被標記為已刪除並不再公開顯示，但紀錄可能仍保留在資料庫中。
          本站目前未提供自助刪除帳戶功能；如需刪除帳戶或你的個人資料，
          請透過聯絡頁電郵提出，我會在合理時間內處理。
        </p>

        <h2>6. 資料安全</h2>
        <p>
          本站採取合理的技術措施保護資料，包括以雜湊形式儲存密碼。
          不過，任何網絡傳輸與儲存都無法保證百分百安全，請使用獨一無二的密碼，
          並妥善保管你的帳戶，不要與他人分享登入狀態。
        </p>

        <h2>7. 你的權利</h2>
        <p>
          你可以要求查閱、更正或刪除本站持有關於你的個人資料。
          如需提出要求，請透過聯絡頁電郵聯絡我；為保障帳戶安全，
          我可能需要先核實你的身分。
        </p>

        <h2>8. 兒童私隱</h2>
        <p>
          本站並非以 13 歲以下兒童為對象，也不會明知而收集兒童的個人資料。
          如你認為兒童曾向本站提供個人資料，請聯絡我，我會將其移除。
        </p>

        <h2>9. 政策變更</h2>
        <p>
          本政策可能會不時更新。任何變更都會刊登在本頁，並修訂上方的「最後更新」日期。
        </p>

        <h2>10. 聯絡</h2>
        <p>
          如對本政策或你的個人資料有任何疑問，請透過
          <RouterLink to="/contact">聯絡頁</RouterLink>電郵聯絡我。
        </p>
      </Box>
      <Button variant="outlined" component={RouterLink} to="/">
        {locale.nav.backHome}
      </Button>
    </PageLayout>
  );
}
