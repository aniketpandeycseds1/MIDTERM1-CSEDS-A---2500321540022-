const http = require('http');
const fs = require('fs');
const path = require('path');

let courses = [
    {
        id: 101,
        courseName: "Full Stack Development",
        courseCode: "FSD201",
        branch: "CSE-DS"
    }
];

let nextId = 102;

const server = http.createServer((req, res) => {

    const url = new URL(req.url, 'http://localhost');
    const pathname = url.pathname;

    if (pathname === '/api/courses' && req.method === 'GET') {

        res.writeHead(200, {
            'Content-Type': 'application/json'
        });

        res.end(JSON.stringify(courses));
    }

    else if (pathname === '/api/courses' && req.method === 'POST') {

        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {

            try {
                const newCourse = JSON.parse(body);

                if (!newCourse.courseName ||
                    !newCourse.courseCode ||
                    !newCourse.branch) {

                    res.writeHead(400);
                    return res.end("All fields are required");
                }

                newCourse.id = nextId++;

                courses.push(newCourse);

                res.writeHead(201, {
                    'Content-Type': 'application/json'
                });

                res.end(JSON.stringify({
                    message: "Course added successfully",
                    courses: courses
                }));

            } catch (error) {

                res.writeHead(400);
                res.end("Invalid JSON data");
            }
        });
    }

    else if (pathname.match(/^\/api\/courses\/\d+$/) &&
             req.method === 'PUT') {

        const id = Number(pathname.split('/')[3]);

        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {

            try {
                const updatedCourse = JSON.parse(body);

                const index = courses.findIndex(c => c.id === id);

                if (index !== -1) {

                    if (!updatedCourse.courseName ||
                        !updatedCourse.courseCode ||
                        !updatedCourse.branch) {

                        res.writeHead(400);
                        return res.end("All fields are required");
                    }

                    courses[index] = {
                        ...updatedCourse,
                        id: id
                    };

                    res.writeHead(200, {
                        'Content-Type': 'application/json'
                    });

                    res.end(JSON.stringify({
                        message: "Course updated successfully"
                    }));

                } else {

                    res.writeHead(404);
                    res.end("Course not found");
                }

            } catch (error) {

                res.writeHead(400);
                res.end("Invalid JSON data");
            }
        });
    }

    else if (pathname.match(/^\/api\/courses\/\d+$/) &&
             req.method === 'DELETE') {

        const id = Number(pathname.split('/')[3]);

        const index = courses.findIndex(c => c.id === id);

        if (index !== -1) {

            courses.splice(index, 1);

            res.writeHead(200, {
                'Content-Type': 'application/json'
            });

            res.end(JSON.stringify({
                message: "Course deleted successfully"
            }));

        } else {

            res.writeHead(404);
            res.end("Course not found");
        }
    }

    else if (req.method === 'GET') {

        const requestedFile =
            pathname === '/' ? 'index.html' : pathname.substring(1);

        const filePath = path.resolve(
            __dirname,
            'public',
            requestedFile
        );

        const publicPath = path.resolve(__dirname, 'public');

        if (!filePath.startsWith(publicPath + path.sep)) {

            res.writeHead(403);
            return res.end("Forbidden");
        }

        const ext = path.extname(filePath);

        const contentTypes = {
            '.html': 'text/html',
            '.css': 'text/css',
            '.js': 'text/javascript'
        };

        fs.readFile(filePath, (err, data) => {

            if (err) {

                res.writeHead(404);
                res.end("File Not Found");

            } else {

                res.writeHead(200, {
                    'Content-Type':
                        contentTypes[ext] || 'application/octet-stream'
                });

                res.end(data);
            }
        });
    }

    else {

        res.writeHead(404);
        res.end("Route Not Found");
    }

});

server.listen(3000, () => {

    console.log("Server running at http://localhost:3000");

});