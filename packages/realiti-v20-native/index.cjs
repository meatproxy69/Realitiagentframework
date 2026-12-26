'use strict';
// Repo-local Realiti 1.0 entry. No new physics or NeuralMesh instance.
const {createNativeInhabited}=require('../../v20/native-inhabited.cjs');
const {createNyxObservationPort}=require('./nyx-observer.cjs');
const {runManagedVisit}=require('./managed-visit.cjs');
const {joinLiveCity}=require('./live-city.cjs');
module.exports=Object.freeze({createNativeInhabited,createNyxObservationPort,runManagedVisit,joinLiveCity});
