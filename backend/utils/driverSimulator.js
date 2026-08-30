import orderModel from '../models/Order.js';

// Store active simulation timers for orders
const activeSimulations = new Map();

/**
 * Starts or updates live GPS movement simulation for an order when status is 'Out for Delivery'
 */
export const startDriverSimulation = (orderId, io) => {
  // If simulation is already running for this order, don't duplicate
  if (activeSimulations.has(orderId.toString())) {
    return;
  }

  console.log(`🚀 Starting live GPS driver simulation for order: ${orderId}`);

  let step = 0;
  const totalSteps = 20; // 20 steps over ~40 seconds

  const timer = setInterval(async () => {
    try {
      step++;
      const order = await orderModel.findById(orderId);
      if (!order || order.status !== 'Out for Delivery') {
        stopDriverSimulation(orderId);
        return;
      }

      const store = order.storeLocation || { lat: 37.7749, lng: -122.4194 };
      const dest = order.deliveryLocation || { lat: 37.7833, lng: -122.4167 };

      const ratio = Math.min(step / totalSteps, 1.0);
      const currentLat = store.lat + (dest.lat - store.lat) * ratio;
      const currentLng = store.lng + (dest.lng - store.lng) * ratio;

      const remainingMins = Math.max(1, Math.ceil((1 - ratio) * 15));

      const driverLocation = {
        lat: currentLat,
        lng: currentLng,
        heading: Math.atan2(dest.lng - store.lng, dest.lat - store.lat) * (180 / Math.PI)
      };

      // Save driver location to DB periodically
      await orderModel.findByIdAndUpdate(orderId, {
        driverLocation,
        estimatedMinutes: remainingMins
      });

      // Broadcast live update to Socket.io
      if (io) {
        io.to(orderId.toString()).emit("driverLocationUpdate", {
          orderId: orderId.toString(),
          driverLocation,
          progress: Math.round(ratio * 100),
          estimatedMinutes: remainingMins
        });

        io.emit("driverLocationUpdate", {
          orderId: orderId.toString(),
          driverLocation,
          progress: Math.round(ratio * 100),
          estimatedMinutes: remainingMins
        });
      }

      // If driver arrived at customer location
      if (step >= totalSteps) {
        stopDriverSimulation(orderId);
        console.log(`📍 Driver arrived at destination for order: ${orderId}`);

        // Auto mark as Delivered
        const timelineItem = {
          status: 'Delivered',
          title: 'Order Delivered',
          description: 'Your order was successfully delivered to your doorstep!',
          timestamp: new Date()
        };

        const updatedOrder = await orderModel.findByIdAndUpdate(
          orderId,
          {
            status: 'Delivered',
            $push: { timeline: timelineItem }
          },
          { new: true }
        );

        if (io) {
          io.to(orderId.toString()).emit("statusUpdate", {
            orderId: orderId.toString(),
            status: 'Delivered',
            order: updatedOrder
          });
          io.emit("statusUpdate", {
            orderId: orderId.toString(),
            status: 'Delivered',
            order: updatedOrder
          });
        }
      }
    } catch (err) {
      console.error(`Error in driver simulation loop for ${orderId}:`, err.message);
      stopDriverSimulation(orderId);
    }
  }, 2000); // update every 2 seconds

  activeSimulations.set(orderId.toString(), timer);
};

export const stopDriverSimulation = (orderId) => {
  const idStr = orderId.toString();
  if (activeSimulations.has(idStr)) {
    clearInterval(activeSimulations.get(idStr));
    activeSimulations.delete(idStr);
    console.log(`⏹️ Stopped driver simulation for order: ${idStr}`);
  }
};
