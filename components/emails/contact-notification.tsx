import {
  Body,
  Container,
  Heading,
  Hr,
  Html,
  Text,
  Preview,
} from "@react-email/components";

export function ContactNotificationEmail({
  name,
  email,
  subject,
  message,
}: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  return (
    <Html>
      <Preview>New contact form message from {name}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={brandTitle}>DeskNest</Heading>
          <Text style={tagline}>Contact form notification</Text>
          <Hr style={hr} />

          <Text style={label}>Name</Text>
          <Text style={value}>{name}</Text>

          <Text style={label}>Email</Text>
          <Text style={value}>{email}</Text>

          <Text style={label}>Subject</Text>
          <Text style={value}>{subject}</Text>

          <Text style={label}>Message</Text>
          <Text style={valueBlock}>{message}</Text>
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

const brandTitle = {
  color: "#2B2230",
  fontSize: 28,
  margin: "0 0 2px",
};

const tagline = {
  color: "#C9A227",
  fontSize: 12,
  letterSpacing: "2px",
  textTransform: "uppercase" as const,
  margin: "0 0 8px",
};

const label = {
  color: "#8A7D84",
  fontSize: 11,
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
  margin: "14px 0 2px",
};

const value = {
  color: "#2B2230",
  fontSize: 14,
  margin: "2px 0",
};

const valueBlock = {
  color: "#2B2230",
  fontSize: 14,
  lineHeight: 1.6,
  margin: "2px 0",
  whiteSpace: "pre-wrap" as const,
};

const hr = {
  borderColor: "#F0E3E5",
  margin: "16px 0",
};
