import { useState } from 'react';
import { useCreateRoom } from '../../hooks/use-rooms';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface Props {
  onClose: () => void;
}

/** Modal dialog for creating a new chat room. */
export function CreateRoomDialog({ onClose }: Props) {
  const [name, setName] = useState('');
  const create = useCreateRoom();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate({ name }, { onSuccess: onClose });
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50">
      <form onSubmit={handleSubmit} className="w-full max-w-sm rounded-lg bg-white p-6 shadow">
        <h2 className="mb-4 text-lg font-semibold">Create Room</h2>
        {create.error && <p className="text-red-500">{(create.error as Error).message}</p>}
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Room name" required />
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" onClick={onClose} className="bg-gray-500">Cancel</Button>
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? 'Creating...' : 'Create'}
          </Button>
        </div>
      </form>
    </div>
  );
}
