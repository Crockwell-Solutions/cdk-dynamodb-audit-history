import { Stack, StackProps } from 'aws-cdk-lib';
import { Construct } from 'constructs';
import { CustomLambda } from '../constructs/custom-lambda';
import { Table } from 'aws-cdk-lib/aws-dynamodb';
import { EnvironmentConfig, Stage } from '../../config';

export interface StatelessStackProps extends StackProps {
  stage: Stage;
  envConfig: EnvironmentConfig;
  claimsTable: Table;
}

export class StatelessStack extends Stack {
  constructor(scope: Construct, id: string, props: StatelessStackProps) {
    super(scope, id, props);
    const { envConfig, claimsTable } = props;

    // Create a Lambda function that will be used to seed the claims data into the claims table
    const seedClaimsFunction = new CustomLambda(this, 'SeedClaimsFunction', {
      envConfig: envConfig,
      source: 'src/seed-claims-function.ts',
      environmentVariables: {
        CLAIMS_TABLE_NAME: claimsTable.tableName,
      },
    }).lambda;
    props.claimsTable.grantReadWriteData(seedClaimsFunction);

  }
}
