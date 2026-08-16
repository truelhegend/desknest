import {
  Body,
  Button,
  Column,
  Container,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Row,
  Section,
  Text,
  Preview,
} from "@react-email/components";
import { formatPrice, formatDate } from "@/lib/utils";
import type { OrderData } from "@/types";

export function OrderConfirmationEmail({ order }: { order: OrderData }) {
  const address = order.shippingAddress;
  return (
    <Html>
      <Preview>
        Thank you for your order {order.orderNumber}! Your DeskNest organizer is being prepared.
      </Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={{ textAlign: "center" as const, paddingBottom: "16px" }}>
            <Img
              src="https://placehold.co/44x44/2B2230/C9A227?text=DN"
              alt="DeskNest"
              width={44}
              height={44}
              style={{ margin: "0 auto", borderRadius: 12 }}
            />
            <Heading style={brandTitle}>DeskNest</Heading>
            <Text style={tagline}>Stylish Paper Desk Organizers</Text>
          </Section>

          <Section style={card}>
            <Heading style={h1}>Order confirmed, thank you! 🎉</Heading>
            <Text style={paragraph}>
              Hi {address?.fullName ?? "there"}, your order is confirmed and our team is carefully
              preparing your organizers.
            </Text>

            <Hr style={hr} />

            <Row>
              <Column>
                <Text style={label}>Order number</Text>
                <Text style={valueBold}>{order.orderNumber}</Text>
              </Column>
              <Column align="right">
                <Text style={label}>Order date</Text>
                <Text style={valueBold}>{formatDate(order.createdAt)}</Text>
              </Column>
            </Row>

            <Hr style={hr} />

            <Text style={label}>Items</Text>
            {order.items.map((item) => (
              <Row key={item.id} style={{ padding: "6px 0" }}>
                <Column>
                  <Text style={value}>{item.name}</Text>
                  <Text style={muted}>
                    Qty {item.quantity}
                    {item.color ? ` · ${item.color}` : ""}
                  </Text>
                </Column>
                <Column align="right">
                  <Text style={value}>{formatPrice(item.price * item.quantity)}</Text>
                </Column>
              </Row>
            ))}

            <Hr style={hr} />

            <Row>
              <Column>
                <Text style={label}>Subtotal</Text>
              </Column>
              <Column align="right">
                <Text style={value}>{formatPrice(order.subtotal)}</Text>
              </Column>
            </Row>
            <Row>
              <Column>
                <Text style={label}>Shipping</Text>
              </Column>
              <Column align="right">
                <Text style={value}>{order.shipping === 0 ? "Free" : formatPrice(order.shipping)}</Text>
              </Column>
            </Row>
            <Row style={{ marginTop: "6px" }}>
              <Column>
                <Text style={totalLabel}>Total</Text>
              </Column>
              <Column align="right">
                <Text style={totalValue}>{formatPrice(order.total)}</Text>
              </Column>
            </Row>

            <Hr style={hr} />

            <Text style={label}>Shipping to</Text>
            <Text style={value}>
              {address?.fullName}
              <br />
              {address?.street}
              <br />
              {address?.city}, {address?.state} {address?.zip}
              <br />
              {address?.country}
            </Text>

            <Section style={{ textAlign: "center" as const, padding: "20px 0 8px" }}>
              <Button href={process.env.NEXTAUTH_URL ?? "http://localhost:3000" + "/track-order"} style={button}>
                Track Your Order
              </Button>
            </Section>

            <Text style={mutedSmall}>
              Want to check progress anytime? Head to our{" "}
              <Link href={process.env.NEXTAUTH_URL ?? "http://localhost:3000" + "/track-order"} style={link}>
                order tracking page
              </Link>{" "}
              with your order number and email.
            </Text>
          </Section>

          <Text style={footer}>
            © {new Date().getFullYear()} DeskNest · Crafted from eco-friendly paper ·{" "}
            <Link href="mailto:hello@desknest.com" style={link}>
              hello@desknest.com
            </Link>
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: "#FBF1F2",
  fontFamily: "Helvetica, Arial, sans-serif",
  padding: "24px 0",
};

const container = {
  backgroundColor: "#FFFFFF",
  borderRadius: 20,
  padding: "32px",
  maxWidth: 560,
  margin: "0 auto",
};

const card = {};

const brandTitle = {
  color: "#2B2230",
  fontSize: 28,
  lineHeight: 1,
  margin: "8px 0 0",
  letterSpacing: "-0.5px",
};

const tagline = {
  color: "#C9A227",
  fontSize: 12,
  letterSpacing: "2px",
  textTransform: "uppercase" as const,
  margin: "4px 0 0",
};

const h1 = {
  color: "#2B2230",
  fontSize: 20,
  margin: "0 0 8px",
};

const paragraph = {
  color: "#5B5058",
  fontSize: 14,
  lineHeight: 1.6,
  margin: "0 0 12px",
};

const label = {
  color: "#8A7D84",
  fontSize: 11,
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
  margin: "6px 0 2px",
};

const value = {
  color: "#2B2230",
  fontSize: 14,
  margin: "2px 0",
};

const valueBold = {
  color: "#2B2230",
  fontSize: 14,
  fontWeight: 600,
  margin: "2px 0",
};

const muted = {
  color: "#8A7D84",
  fontSize: 12,
  margin: "2px 0",
};

const mutedSmall = {
  color: "#8A7D84",
  fontSize: 12,
  lineHeight: 1.5,
};

const totalLabel = {
  color: "#2B2230",
  fontSize: 14,
  fontWeight: 600,
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
};

const totalValue = {
  color: "#2B2230",
  fontSize: 20,
  fontWeight: 700,
};

const hr = {
  borderColor: "#F0E3E5",
  margin: "16px 0",
};

const button = {
  backgroundColor: "#2B2230",
  color: "#FFFFFF",
  padding: "12px 28px",
  borderRadius: 999,
  fontSize: 14,
  fontWeight: 600,
};

const link = {
  color: "#C9A227",
};

const footer = {
  color: "#8A7D84",
  fontSize: 11,
  textAlign: "center" as const,
  paddingTop: "20px",
};
