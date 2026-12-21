export const MESSAGING_LIMIT_CONTEXTS = Object.freeze({
  CONVERSATION_LIMIT_REACHED: Object.freeze({
    title: "You've Reached Your Conversation Limit",
    description:
      "You've used all the conversations included in your current plan. Upgrade your membership to start new conversations.",
  }),
  CONVERSATION_MESSAGE_LIMIT_REACHED: Object.freeze({
    title: "You've Reached the Message Limit",
    description:
      "You've reached the maximum number of messages allowed in this conversation under your current plan.",
  }),
});

export const getMessagingLimitContext = (code) =>
  MESSAGING_LIMIT_CONTEXTS[code] || null;
