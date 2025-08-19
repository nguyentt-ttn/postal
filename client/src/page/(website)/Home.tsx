
import { Button } from '@/components/ui/button';
import { Toaster } from '@/components/ui/toaster';
import { BagForm } from '@/sections/Bag/BagForm/BagForm';
import { BagList } from '@/sections/Bag/BagList/BagList';
import { ItemForm } from '@/sections/Bag/ItemForm/ItemForm';
import { ArrowLeft, List } from 'lucide-react';
import { useState } from 'react'
type AppState = 'create-bag' | 'add-items' | 'view-list';

const HomePage = () => {
    const [currentState, setCurrentState] = useState<AppState>('create-bag');
  const [currentBagId, setCurrentBagId] = useState<string>('');

  const handleBagCreated = (bagId: string) => {
    setCurrentBagId(bagId);
    // setCurrentState('add-items');
    setCurrentState('view-list');

  };

  const handleItemAdded = () => {
    // setCurrentState('view-list');
  };

  const handleBackToCreateBag = () => {
    setCurrentState('create-bag');
    setCurrentBagId('');
  };

  const handleViewList = () => {
    setCurrentState('view-list');
  };
  return (
    <div className="min-h-screen bg-background p-4">
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-bold">Quản lý bưu gửi</h1>
            <div className="flex items-center gap-2">
              {currentState === 'add-items' && (
                <Button
                  variant="outline"
                  onClick={handleBackToCreateBag}
                  className="flex items-center gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Quay lại
                </Button>
              )}
              {currentState !== 'view-list' && (
                <Button
                  variant="outline"
                  onClick={handleViewList}
                  className="flex items-center gap-2"
                >
                  <List className="h-4 w-4" />
                  Xem danh sách
                </Button>
              )}
            </div>
          </div>
        </div>

        {currentState === 'create-bag' && (
          <BagForm onBagCreated={handleBagCreated} />
        )}

        {currentState === 'add-items' && (
          <div className="space-y-6">
            <ItemForm bagId={currentBagId} onItemAdded={handleItemAdded} />
          </div>
        )}

        {currentState === 'view-list' && (
          <BagList onBack={handleBackToCreateBag} />
        )}
      </div>
      <Toaster />
    </div>
  )
}

export default HomePage