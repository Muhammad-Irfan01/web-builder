/**
 * Standalone Published Order History — /pub/:projectId/account/orders (and /account/orders on a store's own address)
 */
import type { Route } from '../+types/root';
import { StorefrontLayout } from '../storefront/StorefrontLayout';
import { resolveProject } from '../lib/project.server';
import { OrdersContent } from './storefront.account.orders';
import '../storefront/storefront.css';

export async function loader({ params, request }: { params: { projectId: string }; request: Request }) {
  const resolved = await resolveProject(request, params.projectId);
  if (!resolved) throw new Response('Not Found', { status: 404 });
  return { storeName: resolved.storeName, themeData: resolved.themeData, apiKey: resolved.apiKey };
}

export default function PubAccountOrders({ loaderData }: Route.ComponentProps) {
  const { storeName, themeData, apiKey } = loaderData as any;
  return (
    <StorefrontLayout storeName={storeName} themeData={themeData} apiKey={apiKey}>
      <OrdersContent />
    </StorefrontLayout>
  );
}
