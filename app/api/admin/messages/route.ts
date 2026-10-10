import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminRequest } from '@/lib/admin/auth';
import { verifySameOrigin, csrfForbiddenResponse } from '@/lib/security/csrf';
import {
  listContactMessages,
  updateContactMessageStatus,
  MessageStatus,
} from '@/lib/messages/service';

export async function GET(request: NextRequest) {
  const isAuthed = await verifyAdminRequest(request);
  if (!isAuthed) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized admin access.' },
      { status: 401 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get('status') || undefined;

    const messages = await listContactMessages(statusParam);
    const allMessages = await listContactMessages('all');

    const counts = {
      all: allMessages.length,
      new: allMessages.filter((m) => m.status === 'new').length,
      read: allMessages.filter((m) => m.status === 'read').length,
      replied: allMessages.filter((m) => m.status === 'replied').length,
    };

    return NextResponse.json({
      success: true,
      messages,
      counts,
    });
  } catch (err: unknown) {
    console.error('Error listing admin contact messages:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to list contact messages.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return csrfForbiddenResponse();
  }

  const isAuthed = await verifyAdminRequest(request);
  if (!isAuthed) {
    return NextResponse.json(
      { success: false, error: 'Unauthorized admin access.' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json().catch(() => ({}));
    const { id, status } = body as { id?: string; status?: MessageStatus };

    if (!id || typeof id !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Message ID is required.' },
        { status: 400 }
      );
    }

    const validStatuses: MessageStatus[] = ['new', 'read', 'replied'];
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status. Must be "new", "read", or "replied".' },
        { status: 400 }
      );
    }

    const updated = await updateContactMessageStatus(id, status);
    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Message not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: updated,
    });
  } catch (err: unknown) {
    console.error('Error updating admin contact message status:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to update contact message status.' },
      { status: 500 }
    );
  }
}
