import { Section } from "@/ui";
import Text from "@/ui/text";

import { TermsInformationProps } from "./type";

const TermsInformation = ({ termsConditions }: TermsInformationProps) => {
  return (
    <Section title="Terms & Conditions">
      <Text
        html={termsConditions || ""}
        className="whitespace-pre-wrap text-sm"
      />
    </Section>
  );
};

export default TermsInformation;
