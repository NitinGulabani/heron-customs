import { Section } from "@/ui";
import Text from "@/ui/text";

import { NotesInformationProps } from "./type";

const NotesInformation = ({ notes }: NotesInformationProps) => {
  return (
    <Section title="Notes">
      <Text html={notes} className="whitespace-pre-wrap text-sm" />
    </Section>
  );
};

export default NotesInformation;
