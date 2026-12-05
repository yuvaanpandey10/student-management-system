import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";

const client = new DynamoDBClient({ region: process.env.AWS_REGION });
const TABLE_NAME = process.env.LOGIN_HISTORY_TABLE || "sms-login-history";

// Writes one login event. Never throws: a logging problem must not break login.
export const recordLoginEvent = async ({ email, result, userAgent }) => {
  // Runs only on AWS Lambda (this variable is set by Lambda automatically).
  if (!process.env.AWS_LAMBDA_FUNCTION_NAME) {
    return;
  }

  try {
    const safeEmail =
      typeof email === "string" && email.trim()
        ? email.trim().toLowerCase().slice(0, 254)
        : "invalid-input";

    await client.send(
      new PutItemCommand({
        TableName: TABLE_NAME,
        Item: {
          email: { S: safeEmail },
          loggedAt: { S: new Date().toISOString() },
          result: { S: result },
          userAgent: {
            S:
              typeof userAgent === "string"
                ? userAgent.slice(0, 200)
                : "unknown",
          },
        },
      }),
    );
  } catch (error) {
    console.error("Login history write failed:", error.name);
  }
};
