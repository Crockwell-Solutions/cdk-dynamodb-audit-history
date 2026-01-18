#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { StatelessStack } from '../lib/stacks/stateless-stack';
import { StatefulStack } from '../lib/stacks/stateful-stack';
import { Stage, getStage, getEnvironmentConfig } from '../config';

const stage = getStage(process.env.STAGE as Stage) as Stage;
const envConfig = getEnvironmentConfig(stage);

const app = new cdk.App();

const statefulStack = new StatefulStack(app, 'DynamoDBAuditHistoryStatefulStack', {
  stage: stage,
  envConfig: envConfig,
});


const statelessStack = new StatelessStack(app, 'DynamoDBAuditHistoryStatelessStack', {
  stage: stage,
  envConfig: envConfig,
  claimsTable: statefulStack.claimsTable,
});

// Ensure the stateful stack is deployed before the stateless stack
statelessStack.addDependency(statefulStack);

// Tag all resources in CloudFormation with the stage name
cdk.Tags.of(app).add('service', 'dynamodb-audit-history');
cdk.Tags.of(app).add('stage', `${stage}`);
