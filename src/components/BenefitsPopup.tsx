import React from 'react';
import { Crown, Gift, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface BenefitsPopupProps {
  onClose: () => void;
  currentVipLevel: number;
}

const BenefitsPopup: React.FC<BenefitsPopupProps> = ({ onClose, currentVipLevel }) => {
  const vipBenefits = [
    { level: 1, recharge: '≥ $1,000', bonus: '₹800/month', color: 'text-gray-600' },
    { level: 2, recharge: '≥ $2,500', bonus: '₹2,000/month', color: 'text-blue-600' },
    { level: 3, recharge: '≥ $5,000', bonus: '₹6,000/month', color: 'text-green-600' },
    { level: 4, recharge: '≥ $10,000', bonus: '₹10,000/month', color: 'text-purple-600' },
    { level: 5, recharge: '≥ $30,000', bonus: '₹30,000/month', color: 'text-yellow-600' },
  ];

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
      <div className="bg-white p-6 mx-4 rounded-lg shadow-lg max-w-md w-full">
        <div className="flex items-center justify-center mb-4">
          <Crown className="w-8 h-8 text-yellow-500 mr-2" />
          <h2 className="text-xl font-bold text-gray-900">VIP Monthly Bonuses</h2>
        </div>
        <p className="text-sm text-gray-600 text-center mb-6">Enjoy exclusive monthly rewards based on your VIP level!</p>
        <div className="space-y-3">
          {vipBenefits.map((benefit) => (
            <div
              key={benefit.level}
              className={`flex items-center justify-between p-3 rounded-lg border ${
                benefit.level === currentVipLevel
                  ? 'bg-yellow-50 border-yellow-300'
                  : 'bg-gray-50 border-gray-200'
              }`}
            >
              <div className="flex items-center">
                <Star className={`w-5 h-5 mr-2 ${benefit.color}`} />
                <div>
                  <p className="font-semibold text-sm">VIP {benefit.level}</p>
                  <p className="text-xs text-gray-500">{benefit.recharge}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm text-green-600">{benefit.bonus}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center mt-4">
          <Gift className="w-6 h-6 text-purple-500 mr-2" />
          <p className="text-xs text-gray-600">Bonuses are credited automatically each month!</p>
        </div>
        <Button onClick={onClose} className="w-full mt-6">
          Close
        </Button>
      </div>
    </div>
  );
};

export default BenefitsPopup;