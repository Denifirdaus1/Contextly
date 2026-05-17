import { openai } from "@ai-sdk/openai";

export const extractionModel = openai.responses(process.env.CONTEXTLY_EXTRACTION_MODEL || "gpt-5.5");
export const sessionAgentModel = openai.responses(process.env.CONTEXTLY_SESSION_AGENT_MODEL || "gpt-5.5");
export const embeddingModel = openai.embedding(process.env.CONTEXTLY_EMBEDDING_MODEL || "text-embedding-3-small");
