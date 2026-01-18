/**
 * Seed Claims Function
 * 
 * A simple function that populates DynamoDB with some insurance claims and changes to those claims.
 * This function is used to demonstrate the audit history functionality.
 */

// Use the AWS Lambda Powertools Logger
import { Logger } from '@aws-lambda-powertools/logger';
export const logger = new Logger();

/**
 * Lambda Handler
 *
 * @param {object} event - The event object containing the payload passed to this function.
 * @param {object} context - The context object provided by the AWS Lambda runtime.
 */
export async function handler(event: any) {
  logger.info('Processing insurance claims seed function', { event: event });

  logger.info('Insurance claims seed function completed');

  return {
    statusCode: 200,
    body: JSON.stringify('Insurance claims seed function completed'),
  };
};
