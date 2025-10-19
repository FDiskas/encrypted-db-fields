import {
  Body,
  CodeBlock,
  Container,
  dracula,
  Head,
  Heading,
  pixelBasedPreset,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";

interface Props {
  validationCode: string;
  siteName: string;
}

const VerifyEmail = ({ validationCode, siteName }: Props) => {
  return (
    <Tailwind
      config={{
        presets: [pixelBasedPreset],
        theme: {
          extend: {
            colors: {
              brand: "#007291",
            },
          },
        },
      }}
    >
      <Head />
      <Body className="text-center">
        <Container className="max-w-sm">
          <Text className="text-xl">Verify Your Identity for {siteName}</Text>
          <Heading>Enter the following code to confirm</Heading>
          <Section>
            <CodeBlock
              className="text-xl text-center"
              theme={dracula}
              code={validationCode}
              language="json"
              lineNumbers={false}
            />
          </Section>
          <Text>Not expecting this email?</Text>
          <Text>Ignore this email if you did not request this code.</Text>
        </Container>
        <Container className="text-balance text-center text-xs text-muted-foreground">
          <Text className="m-0">{siteName}</Text>
        </Container>
      </Body>
    </Tailwind>
  );
};

VerifyEmail.PreviewProps = {
  validationCode: "123456789",
  siteName: "SiteName",
} satisfies Props;

export default VerifyEmail;
