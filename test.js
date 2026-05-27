import http from 'k6/http';
import { sleep, check } from 'k6';

export const options = {
	vus: 2,
	duration: '30s',
};

const endpoints = [
	'https://test.gibli.eu/health',
	'https://test.gibli.eu/categories/all-categories',
	'https://test.gibli.eu/categories/all-sub-categories',
	'https://test.gibli.eu/products/all',
	'https://test.gibli.eu/products/paginated?page=1&limit=20',
	'https://test.gibli.eu/products/search?q=Laptop%20bag',
	'https://test.gibli.eu/subscriptions/plans',
];

export default function () {
	endpoints.forEach((url) => {
		// Extract readable endpoint name
		const endpointName = url.split('.eu')[1];

		// console.log(`Accessing: ${endpointName}`);

		let res = http.get(url, {
			tags: {
				endpoint: endpointName,
			},
		});

		let success = check(res, {
			'status is 200': (r) => r.status === 200,
			'response is JSON': (r) => (r.headers['Content-Type'] || '').includes('application/json'),
		});

		// Log failures clearly
		if (!success) {
			console.error(`
FAILED ENDPOINT:
${endpointName}
STATUS: ${res.status}
BODY: ${res.body.substring(0, 200)}
`);
		}

		// Detect slow endpoints
		if (res.timings.duration > 1000) {
			console.warn(`
SLOW ENDPOINT:
${endpointName}
TIME: ${res.timings.duration}ms
`);
		}
	});

	sleep(1);
}
