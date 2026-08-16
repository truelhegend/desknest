import { Button, Text } from "@react-email/components";
import { BRAND } from "@/lib/constants";

type VerifyEmailProps = {
  name: string;
  verifyUrl: string;
};

export function VerifyEmail({ name, verifyUrl }: VerifyEmailProps) {
  return (
    <table width="100%" cellPadding={0} cellSpacing={0} style={{ backgroundColor: "#fdf6f8" }}>
      <tr>
        <td align="center" style={{ padding: "40px 20px" }}>
          <table width={520} cellPadding={0} cellSpacing={0} style={{ backgroundColor: "#ffffff", borderRadius: 16, overflow: "hidden" }}>
            <tr>
              <td style={{ backgroundColor: "#2B2230", padding: "24px 40px", textAlign: "center" }}>
                <Text style={{ color: "#C9A227", fontSize: 24, fontWeight: 700, fontFamily: "Georgia, serif", margin: 0 }}>
                  {BRAND.name}
                </Text>
              </td>
            </tr>
            <tr>
              <td style={{ padding: "40px 40px 32px" }}>
                <Text style={{ fontSize: 20, fontWeight: 600, color: "#2B2230", fontFamily: "Georgia, serif", marginTop: 0 }}>
                  Verify your email
                </Text>
                <Text style={{ fontSize: 15, color: "#555", lineHeight: "24px", marginTop: 8 }}>
                  Hi {name},
                </Text>
                <Text style={{ fontSize: 15, color: "#555", lineHeight: "24px", marginTop: 8 }}>
                  Thanks for signing up for {BRAND.name}! Please confirm your email address to get started.
                </Text>

                <div style={{ textAlign: "center", margin: "32px 0" }}>
                  <Button
                    href={verifyUrl}
                    style={{
                      backgroundColor: "#2B2230",
                      color: "#ffffff",
                      fontSize: 15,
                      fontWeight: 600,
                      padding: "14px 32px",
                      borderRadius: 8,
                      textDecoration: "none",
                    }}
                  >
                    Verify Email Address
                  </Button>
                </div>

                <Text style={{ fontSize: 13, color: "#999", lineHeight: "20px" }}>
                  If you did not create an account, you can safely ignore this email.
                </Text>
              </td>
            </tr>
            <tr>
              <td style={{ backgroundColor: "#f8f4f5", padding: "20px 40px", textAlign: "center" }}>
                <Text style={{ fontSize: 12, color: "#999", margin: 0 }}>
                  {BRAND.name} · {BRAND.address}
                </Text>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  );
}
