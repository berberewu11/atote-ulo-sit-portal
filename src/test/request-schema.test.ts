import {describe,it,expect} from 'vitest';
import {requestSchema} from '@/lib/request-schema';
const valid={applicant_name:'School Tester',institution:'Wera School',phone:'+251911123456',description:'The school network is not connecting.'};
describe('IT support service rules',()=>{
 for(const service_type of ['maintenance','network','software','training']) it(`accepts ${service_type} requests`,()=>{expect(requestSchema.parse({...valid,service_type}).service_type).toBe(service_type);});
 it('rejects unsupported service types',()=>{expect(requestSchema.safeParse({...valid,service_type:'other'}).success).toBe(false);});
 it('requires a valid phone number',()=>{expect(requestSchema.safeParse({...valid,service_type:'network',phone:'invalid'}).success).toBe(false);});
});