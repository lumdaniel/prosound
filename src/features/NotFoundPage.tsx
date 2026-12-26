import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button, EmptyState, Page } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <Page>
      <EmptyState
        icon={Compass}
        title="Signal lost"
        description="This page doesn't exist. Check the route or head back to the dashboard."
        action={
          <Link to="/">
            <Button variant="primary">Back to dashboard</Button>
          </Link>
        }
        className="mt-16"
      />
    </Page>
  );
}
