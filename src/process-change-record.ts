/**
 * Change Record Function
 * 
 * A simple function that is invoked by EventBridge Pipes when changes occur to records with the main DynamoDB table.
 * Its purpose is to write a summary of the change to a separate DynamoDB table for audit/history purposes.
 * 
 * An example event:
 *

 */

// Use the AWS Lambda Powertools Logger
import { Logger } from '@aws-lambda-powertools/logger';
export const logger = new Logger();
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocument, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';

// Setup the DynamoDB Document client
const marshallOptions = {
  convertEmptyValues: false, // Whether to automatically convert empty strings, blobs, and sets to `null`.
  removeUndefinedValues: true, // Whether to remove undefined values while marshalling.
  convertClassInstanceToMap: true, // Whether to convert typeof object to map attribute.
};
const unmarshallOptions = {
  wrapNumbers: false, // Whether to return numbers as a string instead of converting them to native JavaScript numbers.
};
const translateConfig = { marshallOptions, unmarshallOptions };
const client = new DynamoDBClient();
const ddbDocClient = DynamoDBDocument.from(client, translateConfig);

/**
 * Lambda Handler
 *
 * @param {object} event - The event object containing the payload passed to this function.
 * @param {object} context - The context object provided by the AWS Lambda runtime.
 */
export async function handler(event: any) {
  logger.info('Processing change record function ', { event: event });
  
  return {
    statusCode: 200,
    body: JSON.stringify('Change record function completed'),
  };
};


/**
 * Writes a single record to a DynamoDB table.
 * Performs an update operation rather than a put operation as we cannot guarantee the order of the records.
 *
 * @param {Object} tableName - The dynamodb table to be written to.
 * @param {Object} item - The change record to write to DynamoDB.
 * @param {boolean} onlyNewerRecords - optional flag to only write the record if the updatedAt field is newer than the existing record.
 * @returns {Promise<boolean>} A Promise that resolves when the record is written, true if successful, false otherwise.
 */
export async function writeItem(
  tableName: string,
  item: any,
  onlyNewerRecords: boolean = true,
) {
  let expressionAttributeNames: { [key: string]: string } = {
    '#groupName': 'groupName',
    '#updatedAt': 'updatedAt',
  };
  let expressionAttributeValue: { [key: string]: any } = {
    ':groupName': item.groupName,
    ':updatedAt': item.updatedAt,
  };
  let updateExpression = 'SET #groupName = :groupName, #updatedAt = :updatedAt';
  let conditionExpression = '';

  if (item.executionTime) {
    expressionAttributeNames['#executionTime'] = 'executionTime';
    expressionAttributeValue[':executionTime'] = item.executionTime;
    updateExpression += ', #executionTime = :executionTime';
  }

  if (item.ttl) {
    expressionAttributeNames['#ttl'] = 'ttl';
    expressionAttributeValue[':ttl'] = item.ttl;
    updateExpression += ', #ttl = :ttl';
  }

  if (item.deleted) {
    expressionAttributeNames['#deleted'] = 'deleted';
    expressionAttributeValue[':deleted'] = item.deleted;
    updateExpression += ', #deleted = :deleted';
  }

  if (onlyNewerRecords) {
    conditionExpression += 'attribute_not_exists(#updatedAt) OR #updatedAt < :updatedAt';
  };

  const params = {
    TableName: tableName,
    Key: {
      PK: item.PK,
    },
    ExpressionAttributeNames: expressionAttributeNames,
    ExpressionAttributeValues: expressionAttributeValue,
    UpdateExpression: updateExpression,
  };

  try {
    const response = await ddbDocClient.send(new UpdateCommand(params));
    if (response.$metadata.httpStatusCode === 200) {
      logger.info('Successfully wrote item to DynamoDB', { response: response });
      return true;
    } else {
      logger.error(`Error writing to the ${tableName} table`, { response: response });
      return false;
    }
  } catch (err) {
    logger.error(`Error writing to the ${tableName} table`, { error: err });
    return false;
  }
}