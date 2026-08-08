import React from 'react';
import { AdminPortalModal } from './AdminPortalModal';

interface DatabaseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DatabaseModal: React.FC<DatabaseModalProps> = ({ isOpen, onClose }) => {
  return <AdminPortalModal isOpen={isOpen} onClose={onClose} />;
};
