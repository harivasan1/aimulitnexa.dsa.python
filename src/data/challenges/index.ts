import { ChallengeMeta, RealWorldChallenge } from '../../types/challenge';
import { ecommerceProductSearchChallenge } from './01-ecommerce-product-search';
import { socialMediaFeedChallenge } from './02-social-media-feed';
import { browserHistoryChallenge } from './03-browser-history';
import { customerSupportQueueChallenge } from './04-customer-support-queue';
import { routeFinderChallenge } from './05-route-finder';
import { autocompleteEngineChallenge } from './06-autocomplete-engine';
import { taskSchedulerChallenge } from './07-task-scheduler';
import { databaseIndexingChallenge } from './08-database-indexing';
import { networkRoutingChallenge } from './09-network-routing';
import { textSearchEngineChallenge } from './10-text-search-engine';
import { inventoryManagementChallenge } from './11-inventory-management';
import { eventSchedulingChallenge } from './12-event-scheduling';
import { deliveryRouteOptimizationChallenge } from './13-delivery-route-optimization';

export const ACTIVE_CHALLENGES: RealWorldChallenge[] = [
  ecommerceProductSearchChallenge,
  socialMediaFeedChallenge,
  browserHistoryChallenge,
  customerSupportQueueChallenge,
  routeFinderChallenge,
  autocompleteEngineChallenge,
  taskSchedulerChallenge,
  databaseIndexingChallenge,
  networkRoutingChallenge,
  textSearchEngineChallenge,
  inventoryManagementChallenge,
  eventSchedulingChallenge,
  deliveryRouteOptimizationChallenge,
];

export const ALL_CHALLENGES: ChallengeMeta[] = ACTIVE_CHALLENGES.map((c) => ({
  id: c.id,
  order: c.order,
  title: c.title,
  domain: c.domain,
  summary: c.summary,
  ready: true,
}));

export function getChallengeById(id: string): RealWorldChallenge | undefined {
  return ACTIVE_CHALLENGES.find((c) => c.id === id);
}
