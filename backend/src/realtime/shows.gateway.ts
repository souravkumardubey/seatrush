import { Logger } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WsException,
} from '@nestjs/websockets';
import type { Socket } from 'socket.io';
import { z } from 'zod';

const showSubscriptionSchema = z.object({
  showId: z.string().regex(/^[\w-]{1,64}$/),
});

export const showSeatsRoom = (showId: string): string => `show:${showId}:seats`;

function parseShowId(body: unknown): string {
  const result = showSubscriptionSchema.safeParse(body);
  if (!result.success) {
    throw new WsException('Invalid payload: expected { showId }');
  }
  return result.data.showId;
}

/** Live seat-map channel. Clients join a show room and receive seat deltas broadcast to it. */
@WebSocketGateway({ namespace: '/shows' })
export class ShowsGateway implements OnGatewayConnection {
  private readonly logger = new Logger(ShowsGateway.name);

  handleConnection(client: Socket): void {
    this.logger.debug(`Client connected: ${client.id}`);
  }

  @SubscribeMessage('show:subscribe')
  async subscribe(
    @MessageBody() body: unknown,
    @ConnectedSocket() client: Socket,
  ): Promise<{ subscribed: string }> {
    const showId = parseShowId(body);
    await client.join(showSeatsRoom(showId));
    return { subscribed: showId };
  }

  @SubscribeMessage('show:unsubscribe')
  async unsubscribe(
    @MessageBody() body: unknown,
    @ConnectedSocket() client: Socket,
  ): Promise<{ unsubscribed: string }> {
    const showId = parseShowId(body);
    await client.leave(showSeatsRoom(showId));
    return { unsubscribed: showId };
  }
}
