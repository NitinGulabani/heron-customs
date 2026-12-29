import { AccordionBehavior, AccordionIconPosition } from "./enum";
import { BehaviorContext } from "./type";

const defaultAccordionProps = {
    behavior: AccordionBehavior.DEFAULT,

    showArrow: true,

    iconPosition: AccordionIconPosition.LEFT,

    animationDuration: 250,
};

export const behaviorMap = {
    [AccordionBehavior.DEFAULT]: ({ id, opened }: BehaviorContext) => {
        return opened.includes(id) ? [] : [id];
    },

    [AccordionBehavior.REQUIRED]: ({ id, opened }: BehaviorContext) => {
        if (opened.includes(id)) {
            return null;
        }

        return [id];
    },

    [AccordionBehavior.MULTIPLE]: ({ id, opened }: BehaviorContext) => {
        return opened.includes(id) ? opened.filter((item) => item !== id) : [...opened, id];
    },

    [AccordionBehavior.EXPANDED]: ({ ids }: BehaviorContext) => ids,
};

export { defaultAccordionProps };
